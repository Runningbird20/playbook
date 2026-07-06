import { redirect } from "next/navigation";
import { getSessionCoachId } from "@/lib/auth/session";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Sign up — Playbook" };

export default async function SignupPage() {
  if (await getSessionCoachId()) redirect("/dashboard");
  return <AuthForm mode="signup" />;
}
