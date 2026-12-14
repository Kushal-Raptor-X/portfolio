import { NextResponse } from "next/server";
import {
  allowedLogin,
  cookieName,
  githubUser,
  sealSession,
  stateCookieName,
} from "@/lib/desk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = request.headers.get("cookie") || "";
  const saved = cookie
    .split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${stateCookieName}=`))
    ?.slice(stateCookieName.length + 1);
  const back = new URL("/kn-7f3c", url.origin);
  if (!code || !state || !saved || decodeURIComponent(saved) !== state) {
    back.searchParams.set("error", "state");
    return NextResponse.redirect(back);
  }
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret || !process.env.DESK_SESSION_SECRET) {
    back.searchParams.set("error", "env");
    return NextResponse.redirect(back);
  }
  const redirectUri = `${url.origin}/kn-7f3c/oauth/callback`;
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  });
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  const token = tokenJson.access_token;
  if (!token) {
    back.searchParams.set("error", "token");
    return NextResponse.redirect(back);
  }
  const login = await githubUser(token);
  if (login !== allowedLogin) {
    back.searchParams.set("error", "account");
    return NextResponse.redirect(back);
  }
  const res = NextResponse.redirect(new URL("/kn-7f3c", url.origin));
  res.cookies.set(cookieName, sealSession({ login, token }), {
    httpOnly: true,
    sameSite: "lax",
    secure: url.origin.startsWith("https"),
    path: "/kn-7f3c",
    maxAge: 60 * 60 * 24 * 7,
  });
  res.cookies.set(stateCookieName, "", { path: "/kn-7f3c", maxAge: 0 });
  return res;
}
