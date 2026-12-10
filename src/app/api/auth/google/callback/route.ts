import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface GoogleTokenResponse {
  access_token?: string;
  id_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenInfo {
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  picture?: string;
  nonce?: string;
}

function getSafeOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost && process.env.NODE_ENV !== "development") {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

function clearOAuthCookies(res: NextResponse) {
  for (const name of [
    "t27_oauth_state",
    "t27_oauth_verifier",
    "t27_oauth_nonce",
    "t27_oauth_next",
    "t27_oauth_redirect",
  ]) {
    res.cookies.delete(name);
  }
}

function failRedirect(origin: string, code: string) {
  const res = NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(code)}`);
  clearOAuthCookies(res);
  return res;
}

/**
 * Handles Google OAuth 2.0 Authorization Code + PKCE callback:
 * 1. Validates CSRF state cookie.
 * 2. Exchanges authorization code + PKCE code_verifier using GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET.
 * 3. Validates OIDC id_token audience and SHA-256 nonce claim.
 * 4. Signs the verified user into Supabase Auth via signInWithIdToken and establishes HTTP-only session cookies.
 */
export async function GET(request: NextRequest) {
  const origin = getSafeOrigin(request);
  const { searchParams } = request.nextUrl;

  const oauthError = searchParams.get("error");
  if (oauthError) {
    return failRedirect(origin, `google_${oauthError}`);
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const storedState = request.cookies.get("t27_oauth_state")?.value;
  const codeVerifier = request.cookies.get("t27_oauth_verifier")?.value;
  const rawNonce = request.cookies.get("t27_oauth_nonce")?.value;
  const redirectUri = request.cookies.get("t27_oauth_redirect")?.value || `${origin}/`;
  let nextPath = request.cookies.get("t27_oauth_next")?.value ?? "/dashboard";

  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) {
    nextPath = "/dashboard";
  }

  if (!code || !state || !storedState || !codeVerifier || !rawNonce) {
    return failRedirect(origin, "oauth_state_missing");
  }

  const stateBufA = Buffer.from(state);
  const stateBufB = Buffer.from(storedState);
  if (stateBufA.length !== stateBufB.length || !timingSafeEqual(stateBufA, stateBufB)) {
    return failRedirect(origin, "oauth_state_mismatch");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return failRedirect(origin, "missing_google_credentials");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: codeVerifier,
      }),
    });

    const tokenJson = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenRes.ok || !tokenJson.id_token) {
      return failRedirect(
        origin,
        tokenJson.error ? `token_${tokenJson.error}` : "token_exchange_failed"
      );
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokenJson.id_token)}`
    );
    const tokenInfo = (await verifyRes.json()) as GoogleTokenInfo;
    const expectedHashedNonce = createHash("sha256").update(rawNonce).digest("hex");

    if (
      !verifyRes.ok ||
      tokenInfo.aud !== clientId ||
      tokenInfo.nonce !== expectedHashedNonce ||
      !tokenInfo.email
    ) {
      return failRedirect(origin, "invalid_oidc_token");
    }

    const supabase = await createClient();
    const { data: authData, error: supaErr } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: tokenJson.id_token,
      access_token: tokenJson.access_token,
      nonce: rawNonce,
    });

    if (supaErr || !authData.user) {
      return failRedirect(origin, "supabase_google_provider_disabled");
    }

    // Ensure profile row reflects latest Google name & picture
    await supabase
      .from("profiles")
      .upsert(
        {
          id: authData.user.id,
          email: tokenInfo.email,
          full_name: tokenInfo.name || authData.user.user_metadata?.full_name || null,
          avatar_url: tokenInfo.picture || authData.user.user_metadata?.avatar_url || null,
        },
        { onConflict: "id" }
      );

    const response = NextResponse.redirect(`${origin}${nextPath}`);
    clearOAuthCookies(response);
    return response;
  } catch {
    return failRedirect(origin, "oauth_callback_exception");
  }
}
