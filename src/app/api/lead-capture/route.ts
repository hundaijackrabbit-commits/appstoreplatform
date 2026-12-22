import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getProductById, calculatePrice } from '@/data/products';

const fail = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });
const unavailable = () => fail('We could not confirm delivery. Please email support@startova.space directly.', 503);
const clean = (value: unknown) => typeof value === 'string' ? value.trim() : '';

export async function POST(req: Request) {
  if (!req.headers.get('content-type')?.includes('application/json')) return fail('Expected JSON', 415);
  if (Number(req.headers.get('content-length')) > 16000) return fail('Request too long', 413);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || body.fax) return fail('Invalid request');
  const email = clean(body.email);
  const name = clean(body.name);
  const message = clean(body.message);
  const blog = body.projectType === 'blog-subscription';
  const home = body.projectType === 'homepage';
  if (email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return fail('Check your email address.');
  if (!blog && (!name || name.length > 100 || /[\r\n]/.test(name))) return fail('Enter your name.');
  if (message.length > 2500 || (home && !message)) return fail('Describe your project in up to 2,500 characters.');

  let details = '';
  if (home) {
    const plan = clean(body.plan);
    if (!['One page', 'Business website', 'Store or custom site', 'Help me choose'].includes(plan)) return fail('Choose a project type.');
    details = 'Homepage quote request • ' + plan;
  } else if (!blog) {
    const product = getProductById(clean(body.productId));
    if (!product) return fail('Choose a product.');
    const selected: string[] = product.addons.filter(a => Array.isArray(body.selectedAddons) && body.selectedAddons.includes(a.id)).map(a => a.id);
    details = [product.name, ...selected, 'Estimate in USD ' + calculatePrice(product, selected)].join(' • ');
  }
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) return unavailable();
  try {
    const { data, error } = await new Resend(key).emails.send({
      from, to: 'support@startova.space', replyTo: email,
      subject: blog ? 'StartOva guide signup request' : 'StartOva website inquiry',
      text: blog ? 'Guide signup requested by ' + email + ' on ' + new Date().toISOString()
        : [details, name, email, '', message].join('\n'),
    });
    if (error || !data?.id) return unavailable();
    return NextResponse.json({ success: true, leadId: data.id });
  } catch {
    return unavailable();
  }
}
