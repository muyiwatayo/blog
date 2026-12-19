import { cookies } from "next/headers";

const OAUTH_ERROR_COOKIE = "fieldnotes_oauth_error";

/**
 * The OAuth callback writes its diagnostic into a short-lived cookie before
 * redirecting to /sign-in, because provider errors are too verbose (and too
 * sensitive) to put in a query string. Read it back so the auth forms can
 * show what actually went wrong instead of failing silently.
 *
 * `hasFlag` covers the case where the cookie was blocked: the query string
 * still carries `?error=oauth`, which is enough to explain the usual causes.
 */
export async function readOAuthError(hasFlag: boolean): Promise<string | undefined> {
  const store = await cookies();
  const value = store.get(OAUTH_ERROR_COOKIE)?.value;
  if (value) {
    return (
      "Google sign-in could not be completed: " +
      decodeURIComponent(value) +
      " Check that the Google provider is enabled in Supabase and that this site's URL is listed under Authentication → URL Configuration."
    );
  }
  if (hasFlag) {
    return (
      "Google sign-in could not be completed. Check that the Google provider is enabled in Supabase " +
      "and that http://localhost:3000/auth/callback (plus your production URL) is listed under " +
      "Authentication → URL Configuration."
    );
  }
  return undefined;
}
