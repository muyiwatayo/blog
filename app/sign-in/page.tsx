import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { readOAuthError } from "@/lib/oauth-error";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError = await readOAuthError(Boolean(error));
  return <AuthForm key="sign-in" mode="sign-in" initialError={initialError} />;
}
