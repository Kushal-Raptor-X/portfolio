"use client";

import { useEffect, useState, type FormEvent } from "react";

type EmailNote = {
  title: string;
  text: string;
  placeholder: string;
  submitText: string;
  dismissLabel: string;
  to: string;
  subject: string;
};

const STORAGE_KEY = "kn-email-note";

export default function EmailCapture({ copy }: { copy: EmailNote }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (window.sessionStorage.getItem(STORAGE_KEY)) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const depth = (window.scrollY + window.innerHeight) / doc.scrollHeight;
      if (depth > 0.55) setOpen(true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dismiss = () => {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const body = `Email: ${email}\n\nNot ready to book. Sending a note from the site.`;
    window.location.href = `mailto:${copy.to}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(body)}`;
    dismiss();
  };

  if (!open) return null;

  return (
    <aside className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md rounded-2xl border border-white/10 bg-black/90 p-4 shadow-lg backdrop-blur-md md:inset-x-auto md:right-6">
      <p className="text-sm font-medium text-white">{copy.title}</p>
      <p className="mt-1 text-xs leading-relaxed text-gray-400">{copy.text}</p>
      <form onSubmit={onSubmit} className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor="email-note">
          {copy.placeholder}
        </label>
        <input
          id="email-note"
          required
          type="email"
          value={email}
          placeholder={copy.placeholder}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-1 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white outline-none placeholder:text-gray-600 focus:border-accent/50"
        />
        <button type="submit" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
          {copy.submitText}
        </button>
      </form>
      <button type="button" onClick={dismiss} className="mt-2 text-xs text-gray-500 hover:text-gray-300">
        {copy.dismissLabel}
      </button>
    </aside>
  );
}
