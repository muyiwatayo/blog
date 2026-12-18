import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Set a new password" };

export default function ResetPasswordPage() {
  return <AuthForm key="reset-password" mode="reset-password" />;
}
