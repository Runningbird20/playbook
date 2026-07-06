import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionCoachId } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const coachId = await getSessionCoachId();
  if (!coachId) redirect("/login");
  const coach = await db.coach.findUnique({ where: { id: coachId } });
  if (!coach) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-emerald-900">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="text-lg font-black tracking-tight text-white">
            ▶ Playbook
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-emerald-200 sm:inline">
              Coach {coach.name}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
