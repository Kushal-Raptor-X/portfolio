"use client";

import { useEffect, useState } from "react";

const FILES = [
  "site-config.json",
  "projects.json",
  "experience.json",
  "achievements.json",
  "about.json",
  "gallery.json",
  "craft.json",
];

export default function DeskEditor() {
  const [file, setFile] = useState("projects.json");
  const [text, setText] = useState("");
  const [mode, setMode] = useState("");
  const [note, setNote] = useState("");
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    let cancel = false;
    (async () => {
      const res = await fetch("/kn-7f3c/api");
      if (res.status === 401) {
        if (!cancel) setLocked(true);
        return;
      }
      const data = await res.json();
      if (!cancel) setMode(data.mode || "");
    })();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    if (locked) return;
    let cancel = false;
    (async () => {
      const res = await fetch(`/kn-7f3c/api?file=${file}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!cancel) setText(data.text || "");
    })();
    return () => {
      cancel = true;
    };
  }, [file, locked]);

  const save = async () => {
    setNote("Saving");
    const res = await fetch("/kn-7f3c/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file, text }),
    });
    const data = await res.json();
    setNote(data.error || data.detail || "Saved");
  };

  if (locked) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-gray-300">
        <h1 className="text-2xl text-white">Content desk</h1>
        <p className="mt-4 text-sm leading-relaxed">
          This page is closed until you sign in as Kushal-Raptor-X. On this laptop, run
          npm run dev and open the same path. That local mode commits here and does not push.
        </p>
        <a href="/kn-7f3c/oauth" className="mt-6 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">
          Sign in with GitHub
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-gray-300">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">content desk</p>
      <h1 className="mt-3 text-3xl text-white">Edit the site copy</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed">
        {mode === "local"
          ? "Local mode. Save writes the JSON file and commits it on this machine. It does not push."
          : "Signed in. Save commits the file on GitHub."}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {FILES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setFile(name)}
            className={`rounded-full px-3 py-1 text-xs ${file === name ? "bg-white text-black" : "border border-white/10 text-gray-400"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="mt-6 h-[28rem] w-full rounded-2xl border border-white/10 bg-black/40 p-4 font-mono text-xs text-gray-200 outline-none"
      />
      <div className="mt-4 flex items-center gap-4">
        <button type="button" onClick={save} className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">
          Save
        </button>
        {note && <p className="text-sm text-gray-400">{note}</p>}
      </div>
    </main>
  );
}
