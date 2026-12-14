import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const CONTENT_FILES = [
  "site-config.json",
  "projects.json",
  "experience.json",
  "achievements.json",
  "about.json",
  "gallery.json",
  "craft.json",
] as const;

export type ContentFile = (typeof CONTENT_FILES)[number];

const COOKIE = "kn_desk";
const STATE_COOKIE = "kn_desk_state";
const ALLOWED_LOGIN = "Kushal-Raptor-X";

export function isLocalDesk() {
  return process.env.NODE_ENV === "development";
}

export function contentFilePath(file: string) {
  if (!CONTENT_FILES.includes(file as ContentFile)) return null;
  return path.join(process.cwd(), "content", file);
}

export function readContent(file: string) {
  const abs = contentFilePath(file);
  if (!abs) return null;
  return readFileSync(abs, "utf8");
}

export function writeContent(file: string, text: string) {
  const abs = contentFilePath(file);
  if (!abs) throw new Error("Unknown content file");
  if (text.length > 400_000) throw new Error("File is too large");
  JSON.parse(text);
  writeFileSync(abs, text.endsWith("\n") ? text : `${text}\n`, "utf8");
  return abs;
}

export function commitContent(file: string) {
  const cwd = process.cwd();
  const rel = path.join("content", file);
  const add = spawnSync("git", ["add", "--", rel], { cwd, encoding: "utf8" });
  if (add.status !== 0) throw new Error(add.stderr || "git add failed");
  const commit = spawnSync("git", ["commit", "-m", `Update content/${file}`], {
    cwd,
    encoding: "utf8",
  });
  if (commit.status !== 0) {
    const out = `${commit.stdout || ""}\n${commit.stderr || ""}`;
    if (out.includes("nothing to commit")) return { committed: false, detail: "No change" };
    throw new Error(out.trim() || "git commit failed");
  }
  return { committed: true, detail: (commit.stdout || "").trim() };
}

type Session = { login: string; token: string };

function secret() {
  const value = process.env.DESK_SESSION_SECRET;
  if (!value) return null;
  return value;
}

export function sealSession(session: Session) {
  const key = secret();
  if (!key) throw new Error("DESK_SESSION_SECRET is not set");
  const body = Buffer.from(JSON.stringify(session)).toString("base64url");
  const sig = createHmac("sha256", key).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function openSession(raw: string | undefined): Session | null {
  const key = secret();
  if (!key || !raw || !raw.includes(".")) return null;
  const [body, sig] = raw.split(".");
  const expected = createHmac("sha256", key).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Session;
    if (data.login !== ALLOWED_LOGIN || !data.token) return null;
    return data;
  } catch {
    return null;
  }
}

export function newState() {
  return randomBytes(16).toString("base64url");
}

export const cookieName = COOKIE;
export const stateCookieName = STATE_COOKIE;
export const allowedLogin = ALLOWED_LOGIN;

export async function githubUser(token: string) {
  const res = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "kn-desk",
    },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { login?: string };
  return data.login ?? null;
}

export async function githubWrite(token: string, file: string, text: string) {
  const branch = process.env.GITHUB_CONTENT_BRANCH || "master";
  const repoPath = `content/${file}`;
  const base = `https://api.github.com/repos/Kushal-Raptor-X/portfolio/contents/${repoPath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "kn-desk",
  };
  const current = await fetch(`${base}?ref=${encodeURIComponent(branch)}`, { headers });
  const cur = (await current.json()) as { sha?: string };
  if (!current.ok || !cur.sha) throw new Error("Could not read the file on GitHub");
  const put = await fetch(base, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Update content/${file}`,
      content: Buffer.from(text.endsWith("\n") ? text : `${text}\n`).toString("base64"),
      sha: cur.sha,
      branch,
    }),
  });
  if (!put.ok) throw new Error(`GitHub commit failed (${put.status})`);
  return { committed: true, detail: `Committed content/${file} on ${branch}` };
}
