import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

function signInError(origin: string, message: string) {
  const response = NextResponse.redirect(new URL("/sign-in?error=oauth", origin));
  response.headers.set("Cache-Control", "no-store");
  // Preserve the actual error safely in a same-site cookie; the sign-in page can show
  // a useful diagnostic without putting provider details into a redirect URL.
  response.cookies.set("fieldnotes_oauth_error", message.slice(0, 300), {
    httpOnly: false,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: 120,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const providerError =
    requestUrl.searchParams.get("error_description") ||
    requestUrl.searchParams.get("error") ||
    requestUrl.searchParams.get("error_code");
  const code = requestUrl.searchParams.get("code");
  const nextPath = requestUrl.searchParams.get("next") || "/dashboard";
  const fallback = new URL("/dashboard", requestUrl.origin);
  const destination =
    nextPath.startsWith("/") && !nextPath.startsWith("//") && URL.canParse(nextPath, requestUrl.origin)
      ? new URL(nextPath, requestUrl.origin)
      : fallback;

  if (providerError) return signInError(requestUrl.origin, providerError);
  if (!code) {
    return signInError(
      requestUrl.origin,
      "No OAuth authorization code was returned. Verify the callback URL in Supabase Auth settings.",
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return signInError(requestUrl.origin, "Supabase environment variables are missing on the deployment.");
  }

  const response = NextResponse.redirect(
    destination.origin === requestUrl.origin ? destination : fallback,
  );
  response.headers.set("Cache-Control", "no-store");

  // Write session cookies directly onto the redirect response so they reach the
  // browser even when the callback endpoint returns a redirect.
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Supabase could not exchange the OAuth authorization code.", error);
    return signInError(requestUrl.origin, error.message);
  }

  return response;
}
