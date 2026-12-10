import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

function toBase64Url(buf: Buffer) {
  return buf.toString("base64url");
}

function getSafeOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost && process.env.NODE_ENV !== "development") {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

/**
 * Initiates Google OAuth 2.0 Authorization Code Flow with PKCE (S256) and OIDC nonce.
 * Uses GOOGLE_CLIENT_ID from environment variables and defaults redirect_uri to "<origin>/"
 * matching the registered Authorized Redirect URI (e.g. https://techithon-27.vercel.app/).
 */
export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const origin = getSafeOrigin(request);

  if (!clientId) {
    return NextResponse.redirect(`${origin}/login?error=missing_google_client_id`);
  }

  let nextPath = request.nextUrl.searchParams.get("next") ?? "/dashboard";
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) {
    nextPath = "/dashboard";
  }

  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() || `${origin}/`;

  const state = toBase64Url(randomBytes(24));
  const codeVerifier = toBase64Url(randomBytes(32));
  const codeChallenge = createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  const rawNonce = toBase64Url(randomBytes(24));
  const hashedNonce = createHash("sha256").update(rawNonce).digest("hex");

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("nonce", hashedNonce);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(authUrl.toString());
  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  };

  response.cookies.set("t27_oauth_state", state, cookieOpts);
  response.cookies.set("t27_oauth_verifier", codeVerifier, cookieOpts);
  response.cookies.set("t27_oauth_nonce", rawNonce, cookieOpts);
  response.cookies.set("t27_oauth_next", nextPath, cookieOpts);
  response.cookies.set("t27_oauth_redirect", redirectUri, cookieOpts);

  return response;
}
