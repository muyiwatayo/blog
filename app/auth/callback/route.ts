import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function redirectToSignIn(origin: string, message: string) {
  const url = new URL("/sign-in", origin);
  url.searchParams.set("error", "oauth");
  url.searchParams.set("message", message.slice(0, 240));
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const providerError = requestUrl.searchParams.get("error_description") ||
    requestUrl.searchParams.get("error") ||
    requestUrl.searchParams.get("error_code");
  const code = requestUrl.searchParams.get("code");
  const requestedPath = requestUrl.searchParams.get("next") || "/dashboard";
  const fallback = new URL("/dashboard", requestUrl.origin);
  const destination =
    requestedPath.startsWith("/") && !requestedPath.startsWith("//") && URL.canParse(requestedPath, requestUrl.origin)
      ? new URL(requestedPath, requestUrl.origin)
      : fallback;

  if (providerError) return redirectToSignIn(requestUrl.origin, providerError);
  if (!code) {
    return redirectToSignIn(
      requestUrl.origin,
      "No authorization code was returned. Check the Supabase and Google OAuth redirect URLs, then try again.",
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("Supabase could not exchange the OAuth authorization code.", error);
      return redirectToSignIn(requestUrl.origin, error.message);
    }
  } catch (error) {
    console.error("Could not complete the Supabase OAuth callback.", error);
    return redirectToSignIn(
      requestUrl.origin,
      error instanceof Error ? error.message : "Could not complete Google sign-in.",
    );
  }

  return NextResponse.redirect(destination.origin === requestUrl.origin ? destination : fallback);
}
