"use client";

import { useState, type FormEvent } from "react";
import Reveal from "./Reveal";

type CommissionCopy = {
  headline: string;
  text: string;
  form: {
    to: string;
    subject: string;
    kinds: string[];
    pricingNote: string;
    nameLabel: string;
    emailLabel: string;
    kindLabel: string;
    briefLabel: string;
    budgetLabel: string;
    submitText: string;
  };
};

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-accent/50";

export default function CommissionForm({ copy }: { copy: CommissionCopy }) {
  const { form } = copy;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState(form.kinds[0] ?? "");
  const [brief, setBrief] = useState("");
  const [budget, setBudget] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Need: ${kind}`,
      `Budget: ${budget || "not set"}`,
      "",
      brief,
    ].join("\n");
    const href = `mailto:${form.to}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
  };

  return (
    <section id="commission" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <p data-reveal className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
            {"// commission"}
          </p>
          <h2 data-reveal className="mt-4 text-4xl font-medium tracking-tight text-white md:text-5xl">
            {copy.headline}
          </h2>
          <p data-reveal className="mt-4 max-w-2xl text-[16px] text-gray-400">
            {copy.text}
          </p>
        </Reveal>

        <form onSubmit={onSubmit} className="glass mt-10 max-w-2xl rounded-3xl p-6 md:p-8">
          <p className="text-sm leading-relaxed text-gray-400">{form.pricingNote}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block font-mono text-xs text-gray-500">{form.nameLabel}</span>
              <input required value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
            </label>
            <label className="block">
              <span className="mb-1.5 block font-mono text-xs text-gray-500">{form.emailLabel}</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block font-mono text-xs text-gray-500">{form.kindLabel}</span>
              <select value={kind} onChange={(e) => setKind(e.target.value)} className={fieldClass}>
                {form.kinds.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block font-mono text-xs text-gray-500">{form.briefLabel}</span>
              <textarea
                required
                rows={4}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block font-mono text-xs text-gray-500">{form.budgetLabel}</span>
              <input value={budget} onChange={(e) => setBudget(e.target.value)} className={fieldClass} />
            </label>
          </div>
          <button
            type="submit"
            className="mt-6 inline-flex items-center rounded-full bg-white px-5 py-2 text-sm font-semibold text-black"
          >
            {form.submitText}
          </button>
        </form>
      </div>
    </section>
  );
}
