import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function signInWithError(origin: string) {
  return NextResponse.redirect(new URL("/sign-in?error=oauth", origin));
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const authError = requestUrl.searchParams.get("error");
  const code = requestUrl.searchParams.get("code");
  const nextPath = requestUrl.searchParams.get("next") || "/dashboard";
  const fallbackUrl = new URL("/dashboard", requestUrl.origin);
  const candidateUrl =
    nextPath.startsWith("/") && !nextPath.startsWith("//") && URL.canParse(nextPath, requestUrl.origin)
      ? new URL(nextPath, requestUrl.origin)
      : fallbackUrl;
  const nextUrl = candidateUrl.origin === requestUrl.origin ? candidateUrl : fallbackUrl;

  // Supabase redirects provider failures here using OAuth error parameters rather than a code.
  if (authError || !code) return signInWithError(requestUrl.origin);

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return signInWithError(requestUrl.origin);
  } catch (error) {
    console.error("Could not complete the Supabase OAuth callback.", error);
    return signInWithError(requestUrl.origin);
  }

  return NextResponse.redirect(nextUrl);
}
