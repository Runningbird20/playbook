import Link from "next/link";
import { getSessionCoachId } from "@/lib/auth/session";

export default async function LandingPage() {
  const loggedIn = Boolean(await getSessionCoachId());
  return (
    <main className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <span className="text-lg font-black tracking-tight text-emerald-800">
          ▶ Playbook
        </span>
        <nav className="flex items-center gap-3 text-sm">
          {loggedIn ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-600"
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="font-medium text-slate-600 hover:text-slate-900">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-600"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>
      <section className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
          Draw up the play.
          <br />
          <span className="text-emerald-700">Send it to the team.</span>
        </h1>
        <p className="mt-4 max-w-lg text-lg text-slate-600">
          Build your roster, assign positions, design plays on a real field, and share
          playbooks with each player through a private link. No player accounts needed.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href="/signup"
            className="rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-600"
          >
            Create your playbook
          </Link>
        </div>
      </section>
    </main>
  );
}
