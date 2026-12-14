"use client";

import { useState } from "react";
import Reveal from "./Reveal";

const RAMP = " .:-=+*#%@";
const MAX_BYTES = 8 * 1024 * 1024;
const COLS = 72;

type AsciiCopy = {
  kicker: string;
  title: string;
  text: string;
  pickLabel: string;
  copyLabel: string;
  copiedLabel: string;
  tooBig: string;
  unreadable: string;
};

function toAscii(img: HTMLImageElement) {
  const aspect = img.height / img.width;
  const rows = Math.max(12, Math.min(48, Math.round(COLS * aspect * 0.5)));
  const canvas = document.createElement("canvas");
  canvas.width = COLS;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "";
  ctx.drawImage(img, 0, 0, COLS, rows);
  const data = ctx.getImageData(0, 0, COLS, rows).data;
  let out = "";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < COLS; x++) {
      const i = (y * COLS + x) * 4;
      const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
      const idx = Math.min(RAMP.length - 1, Math.round(lum * (RAMP.length - 1)));
      out += RAMP[idx];
    }
    out += "\n";
  }
  return out;
}

export default function AsciiTool({ copy }: { copy: AsciiCopy }) {
  const [ascii, setAscii] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  const onFile = (file: File | undefined) => {
    setCopied(false);
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setAscii("");
      setNote(copy.tooBig);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setAscii(toAscii(img));
      setNote("");
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setAscii("");
      setNote(copy.unreadable);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const copyText = async () => {
    if (!ascii) return;
    await navigator.clipboard.writeText(ascii);
    setCopied(true);
  };

  return (
    <section id="ascii" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <p data-reveal className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
            {copy.kicker}
          </p>
          <h2 data-reveal className="mt-4 text-4xl font-medium tracking-tight text-white md:text-5xl">
            {copy.title}
          </h2>
          <p data-reveal className="mt-4 max-w-2xl text-[16px] text-gray-400">
            {copy.text}
          </p>
        </Reveal>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">
            {copy.pickLabel}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
          </label>
          {ascii && (
            <button
              type="button"
              onClick={copyText}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              {copied ? copy.copiedLabel : copy.copyLabel}
            </button>
          )}
        </div>

        {note && <p className="mt-4 text-sm text-accent">{note}</p>}

        {ascii && (
          <pre className="glass mt-8 max-h-[28rem] overflow-auto rounded-2xl p-4 font-mono text-[10px] leading-[1.15] text-gray-300">
            {ascii}
          </pre>
        )}
      </div>
    </section>
  );
}
