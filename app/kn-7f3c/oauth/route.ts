import { NextResponse } from "next/server";
import { newState, stateCookieName } from "@/lib/desk";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "GITHUB_CLIENT_ID is not set. See the setup list." },
      { status: 500 }
    );
  }
  const origin = new URL(request.url).origin;
  const redirectUri = `${origin}/kn-7f3c/oauth/callback`;
  const state = newState();
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", "public_repo");
  url.searchParams.set("state", state);
  url.searchParams.set("allow_signup", "false");
  const res = NextResponse.redirect(url);
  res.cookies.set(stateCookieName, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https"),
    path: "/kn-7f3c",
    maxAge: 600,
  });
  return res;
}
