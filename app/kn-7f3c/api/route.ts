import { NextResponse } from "next/server";
import {
  CONTENT_FILES,
  commitContent,
  cookieName,
  githubWrite,
  isLocalDesk,
  openSession,
  readContent,
  writeContent,
} from "@/lib/desk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authed(request: Request) {
  if (isLocalDesk()) return { ok: true as const, mode: "local" as const, token: "" };
  const raw = request.headers
    .get("cookie")
    ?.split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  const session = openSession(raw ? decodeURIComponent(raw) : undefined);
  if (!session) return { ok: false as const };
  return { ok: true as const, mode: "github" as const, token: session.token };
}

export async function GET(request: Request) {
  const gate = authed(request);
  if (!gate.ok) {
    return NextResponse.json({ error: "Sign in with GitHub first.", setup: true }, { status: 401 });
  }
  const file = new URL(request.url).searchParams.get("file");
  if (!file) {
    return NextResponse.json({ mode: gate.mode, files: CONTENT_FILES });
  }
  const text = readContent(file);
  if (text == null) return NextResponse.json({ error: "Unknown file" }, { status: 404 });
  return NextResponse.json({ file, text });
}

export async function POST(request: Request) {
  const gate = authed(request);
  if (!gate.ok) {
    return NextResponse.json({ error: "Sign in with GitHub first.", setup: true }, { status: 401 });
  }
  const body = (await request.json()) as { file?: string; text?: string };
  if (!body.file || typeof body.text !== "string") {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  try {
    JSON.parse(body.text);
    if (gate.mode === "local") {
      writeContent(body.file, body.text);
      const result = commitContent(body.file);
      return NextResponse.json({ ok: true, ...result });
    }
    const result = await githubWrite(gate.token, body.file, body.text);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Save failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
