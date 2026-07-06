import { redirect } from "next/navigation";
import { getSessionCoachId } from "@/lib/auth/session";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Log in — Playbook" };

export default async function LoginPage() {
  if (await getSessionCoachId()) redirect("/dashboard");
  return <AuthForm mode="login" />;
}
