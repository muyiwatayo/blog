import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { readOAuthError } from "@/lib/oauth-error";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError = await readOAuthError(Boolean(error));
  return <AuthForm key="sign-up" mode="sign-up" initialError={initialError} />;
}
