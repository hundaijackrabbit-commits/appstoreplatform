'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Sparkles, MapPin, Truck, ChevronDown } from 'lucide-react';
import { track } from '@vercel/analytics';

const plans = [
  { name: 'One page', price: '299', use: 'You sell one main service and want calls or estimates.',
    features: ['One mobile-friendly page in your branding', 'Service area, photos and contact form', 'Launch and project files'], image: 'landing' },
  { name: 'Business website', price: '799', use: 'Customers need to compare services or see past work before they call.',
    features: ['Up to five pages', 'Room for service details and project galleries', 'Contact form, launch and project files'], image: 'business' },
  { name: 'Store or custom site', price: '1,499', use: 'Customers need to order, pay or follow a custom process online.',
    features: ['A scope based on your buying process', 'Checkout and integrations priced by requirement', 'Launch and project files'], image: 'store' },
];

const examples = [
  { name: 'Mobile detailer', brand: 'Foothill Detailing', area: 'Calgary & Airdrie', title: 'A clean car without the drive across town.',
    copy: 'We bring water and power to your driveway. Choose an interior reset or a full detail.', action: 'Get a detailing quote', prompt: 'Vehicle size · Neighbourhood · Service' },
  { name: 'Food truck', brand: 'Lunch Break Kitchen', area: 'Calgary events', title: 'Bring the lunch rush to your office.',
    copy: 'Hot sandwiches and sides for team lunches and private events. We roll up, cook and serve on site.', action: 'Check an event date', prompt: 'Event date · Location · Guest count' },
  { name: 'Contractor', brand: 'Aspen Fence Co.', area: 'Calgary & Cochrane', title: 'A new fence before the dog finds the gap.',
    copy: 'From a leaning gate to a full cedar fence, we handle removal, installation and cleanup.', action: 'Request an estimate', prompt: 'Fence length · Material · Postal code' },
];

const faqs = [
  ['What do I need to send?', 'Start with what you sell, where you work and how customers reach you. Before the build, gather your logo if you have one, photos you have permission to use and the wording you want on the site. Ask us to price writing or branding separately if you need help.'],
  ['What costs extra?', 'Domain renewals, hosting, email and paid services can carry separate fees. Extra pages, copywriting, integrations and ongoing changes are quoted separately. Ask for both the launch cost and the renewal costs before deciding.'],
  ['How long will it take?', 'Allow roughly 3–5 business days for a single page once your content is ready. Larger sites depend on the features and feedback involved. Your quote will cover timing and revisions.'],
  ['Can I keep my domain and edit the site later?', 'We can usually connect an existing domain. You keep your project files and can hire another developer for edits. If you need a visual editor for frequent updates, mention it in your request so we can discuss the options.'],
  ['Will this bring me customers?', 'A website gives people who find you through referrals, search or social media a place to check your work and get in touch. It cannot guarantee visitors or sales. Start by putting the link wherever customers already look for you.'],
];

const primary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-300 px-5 py-3 font-semibold text-slate-950 hover:bg-emerald-200 disabled:opacity-60';
const wrap = 'mx-auto max-w-6xl px-5 sm:px-8';
const eyebrow = 'mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300';
const heading = 'text-3xl font-semibold tracking-tight sm:text-4xl';
const field = 'mt-2 w-full rounded-xl border border-white/20 bg-[#0b101d] px-4 py-3 text-base text-white focus:outline-emerald-300';

export default function HomePage() {
  const [sample, setSample] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [plan, setPlan] = useState('Help me choose');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const demo = examples[sample];

  function quote(source: string, choice?: string) {
    if (choice) setPlan(choice);
    if (status === 'sent') setStatus('idle');
    track('Quote opened', { source, plan: choice || plan });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus('sending');
    track('Quote submitted', { plan });
    try {
      const result = await fetch('/api/lead-capture', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, plan, projectType: 'homepage' }),
        signal: AbortSignal.timeout(15000),
      });
      if (!result.ok || !(await result.json()).success) throw new Error();
      form.reset();
      setStatus('sent');
      track('Quote accepted', { plan });
    } catch {
      setStatus('failed');
      track('Quote failed', { plan });
    }
  }

  return (
    <div id="top" className="bg-[#080912] text-white [&_section]:scroll-mt-20">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080912]/95 backdrop-blur">
        <nav className={wrap + ' flex items-center justify-between gap-3 py-3'}>
          <a href="#top" className="flex items-center gap-2 text-xl font-bold"><Sparkles className="text-emerald-300" />StartOva</a>
          <div className="hidden gap-6 text-sm text-slate-300 md:flex">
            <a href="#examples">Examples</a><a href="#pricing">Pricing</a><a href="#how-it-works">How it works</a><a href="#faq">FAQ</a><Link href="/blog">Blog</Link>
          </div>
          <a className="rounded-lg border border-emerald-300/50 px-3 py-2 text-sm text-emerald-200" href="#contact" onClick={() => quote('header')}>Get a quote</a>
        </nav>
      </header>
      <main>
        <div className="bg-[radial-gradient(ellipse_at_top_left,#0c302d,transparent_60%)]">
          <section className={wrap + ' grid items-center gap-10 py-12 lg:grid-cols-[1.12fr_1fr] lg:py-20'}>
            <div id="who-this-is-for">
              <p className={eyebrow}>Small business websites · From US$299</p>
              <h1 className="text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl">Turn referrals into <span className="text-emerald-300">quote requests.</span></h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">We build and launch a website that shows your work, says where you serve and makes it easy to request a quote from a phone.</p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <a className={primary} href="#contact" onClick={() => quote('hero')}>Get my website quote <ArrowRight size={18}/></a>
                <a className="underline underline-offset-4" href="#pricing" onClick={() => track('Pricing opened')}>Compare prices</a>
              </div>
              <p className="mt-4 text-sm text-slate-400">No payment to ask. You keep the files after launch.</p>
            </div>
            <div id="examples" className="min-w-0 scroll-mt-24">
              <p className="mb-3 text-sm text-slate-300">Try a sample homepage</p>
              <div className="mb-3 flex flex-wrap gap-2">
                {examples.map((item,i) => <button type="button" key={item.name} aria-pressed={i===sample}
                  onClick={() => { setSample(i); setExpanded(false); track('Example viewed', { industry: item.name }); }}
                  className="rounded-full border border-white/20 px-3 py-2 text-xs aria-pressed:border-emerald-300 aria-pressed:text-emerald-300">{item.name}</button>)}
              </div>
              <div className="rounded-3xl bg-[#f7f4e8] p-6 text-[#103a38] shadow-2xl sm:p-8" aria-live="polite">
                <div className="flex items-center gap-2 border-b border-black/15 pb-4 font-bold"><Truck size={22} />{demo.brand}</div>
                <p className="mt-6 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider"><MapPin size={15}/>{demo.area}</p>
                <p className="my-3 font-serif text-3xl leading-tight sm:text-4xl">{demo.title}</p>
                <p className="mb-5 leading-6">{demo.copy}</p>
                <button className="rounded-full bg-[#103a38] px-5 py-3 text-sm font-semibold text-white" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{demo.action} →</button>
                {expanded && <p className="mt-4 text-sm">A short form would ask for these details.<br/><strong>{demo.prompt}</strong></p>}
              </div>
              <p className="mt-3 text-xs text-slate-400">Fictional business examples. The buttons demonstrate a customer inquiry.</p>
            </div>
          </section>
        </div>

        <section id="pricing" className={wrap + ' py-14'}>
          <p className={eyebrow}>One-time build prices in USD</p>
          <h2 className={heading}>How much website do you need?</h2>
          <p className="mt-4 max-w-2xl leading-7 text-slate-300">If most people ask the same three questions before hiring you, start with one page. Add pages when different customers need different answers.</p>
          <div className="mt-8 grid gap-5 lg:grid-cols-3" id="categories">
            {plans.map((item,i) => <article key={item.name} className="flex flex-col rounded-3xl border border-white/15 bg-white/[0.04] p-5">
              <Image src={'/images/example-' + item.image + '.webp'} alt={item.name + ' design example'} width={800} height={520} className="mb-5 aspect-[1.7] w-full rounded-xl object-cover object-top"/>
              <h3 className="text-xl font-semibold">{item.name}</h3>
              <p className="my-3 text-3xl font-semibold text-emerald-200"><span className="text-sm">From </span>${item.price}</p>
              <p className="text-slate-300">{item.use}</p>
              <ul className="my-6 space-y-3 text-sm text-slate-300">{item.features.map(feature => <li className="flex gap-2" key={feature}><Check className="shrink-0 text-emerald-300" size={18}/>{feature}</li>)}</ul>
              <a className={primary + ' mt-auto'} href="#contact" onClick={() => quote('package', item.name)}>Request a quote</a>
              {i===0 && <Link href="/product/modern-landing" className="mt-4 text-center text-sm underline" onClick={() => track('Starter details opened')}>View add-ons and order online</Link>}
            </article>)}
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-400">No ongoing StartOva subscription required. Domain registration, hosting, paid tools and future edits can cost extra. We’ll outline those costs in your quote.</p>
        </section>

        <section id="how-it-works" className="border-y border-white/10 bg-white/[0.025]">
          <div className={wrap + ' py-14'}>
            <p className={eyebrow}>How it works</p>
            <h2 className={heading}>From your first email to a link you can share</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              <div id="problem"><h3 className="text-xl font-semibold">01 · Tell us about a typical job</h3>
                <p className="mt-3 leading-7 text-slate-300">What does someone ask before they book? Send a few sentences or your current social page. We’ll suggest a scope, price and timeline by email.</p></div>
              <div id="trust"><h3 className="text-xl font-semibold">02 · Review the site</h3>
                <p className="mt-3 leading-7 text-slate-300">Once you approve the scope, we use your photos, wording and brand to build the site. Review the pages on your phone and check the contact details before launch.</p></div>
              <div id="what-you-get"><h3 className="text-xl font-semibold">03 · Launch and keep the files</h3>
                <p className="mt-3 leading-7 text-slate-300">We publish your website and provide the source code, files, commercial use rights and setup notes. You can take them to another developer for future work.</p></div>
            </div>
          </div>
        </section>
        <section id="faq" className={wrap + ' py-14'}>
          <p className={eyebrow}>Before you decide</p>
          <h2 id="comparison" className={heading}>Questions about the build</h2>
          <div className="mt-6 divide-y divide-white/15">{faqs.map(([q,a]) =>
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none justify-between gap-4 font-medium">{q}<ChevronDown className="shrink-0 text-emerald-300 group-open:rotate-180" /></summary>
              <p className="mt-3 max-w-3xl leading-7 text-slate-300">{a}</p>
            </details>)}</div>
        </section>
        <section id="contact" className={wrap + ' grid gap-8 pb-16 lg:grid-cols-2'}>
          <div>
            <p className={eyebrow}>Request a website quote</p>
            <h2 className={heading}>What should a customer do on your site?</h2>
            <p className="my-5 leading-7 text-slate-300">Tell us what you do and whether you want calls, bookings or orders. We’ll email you a recommended scope, estimated cost and timeline. You decide whether to go ahead.</p>
            <a href="mailto:support@startova.space" onClick={() => track('Email link opened')} className="text-emerald-300 underline">support@startova.space</a>
          </div>
          {status === 'sent' ? <div role="status" className="rounded-3xl border border-emerald-300/30 bg-emerald-300/10 p-6">
            <h3 className="text-xl font-semibold">Thanks, your request was sent.</h3><p className="mt-2">We’ll reply to the email you provided. No payment has been taken.</p>
          </div> : <form method="post" onSubmit={submit} className="grid gap-5 rounded-3xl border border-white/15 bg-white/5 p-6 text-sm">
            <input type="text" name="fax" hidden tabIndex={-1} autoComplete="off" />
            <label>Your name<input className={field} required autoComplete="name" name="name" maxLength={100}/></label>
            <label>Email address<input className={field} required autoComplete="email" type="email" name="email" maxLength={254}/></label>
            <label>Which website are you considering?<select className={field} value={plan} onChange={e => setPlan(e.target.value)}>
              <option>Help me choose</option>{plans.map(item => <option key={item.name}>{item.name}</option>)}
            </select></label>
            <label>What do you need?<textarea className={field} required name="message" rows={4} maxLength={2500} placeholder="I run a mobile detailing service in Calgary. I want customers to request quotes while I’m on a job."/></label>
            {status === 'failed' && <p role="alert" className="text-amber-200">We couldn’t confirm delivery. Check your details and retry, or email support@startova.space directly.</p>}
            <button className={primary} disabled={status==='sending'}>{status==='sending' ? 'Sending…' : 'Request my quote'}</button>
            <p className="text-xs text-slate-400">No card required. We use your details to respond to your request. <Link href="/privacy-policy" className="underline">Privacy policy</Link></p>
          </form>}
        </section>
      </main>
    </div>
  );
}
