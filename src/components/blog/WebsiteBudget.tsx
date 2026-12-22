'use client';

import { useState } from 'react';

const fields = [
  ['Initial build ($)', '800'],
  ['Monthly costs ($)', '45'],
  ['Annual domain and edits ($)', '120'],
  ['Earnings per extra job after direct costs ($)', '120'],
];

export default function WebsiteBudget() {
  const [values, setValues] = useState(fields.map(field => field[1]));
  const [build, monthly, annual, job] = values.map(value => Math.round(Number(value) * 100));
  const valid = values.every(value => value.trim() && Number.isFinite(Number(value)) && Number(value) >= 0)
    && job > 0;
  const recurring = monthly * 12 + annual;
  const firstYear = build + recurring;
  const dollars = (cents: number) => '$' + (cents / 100).toLocaleString('en-CA', { maximumFractionDigits: 2 });

  return (
    <section className="my-8 rounded-2xl border border-emerald-300/30 bg-emerald-300/5 p-5">
      <h2>Website cost calculator</h2>
      <p>Replace the example figures with your quote. Use one currency and count each cost once. Rates stay flat in this estimate.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([label], index) => (
          <label key={label} className="flex flex-col justify-between gap-2 text-sm">
            {label}
            <input type="number" min={index === 3 ? 0.01 : 0} step="0.01" inputMode="decimal"
              className="w-full rounded-lg border border-white/25 bg-black/40 p-3 text-base text-white"
              value={values[index]} onChange={event => {
                const next = [...values];
                next[index] = event.target.value;
                setValues(next);
              }} />
          </label>
        ))}
      </div>
      <output className="mt-5 block text-emerald-200" aria-live="polite">
        {valid ? <>Year one costs {dollars(firstYear)}. Three years cost {dollars(build + 3 * recurring)}.
          You need {Math.ceil(firstYear / job)} additional jobs to cover year one.</>
          : 'Enter all four amounts. Costs can be zero. Earnings per job must be positive.'}
      </output>
    </section>
  );
}
