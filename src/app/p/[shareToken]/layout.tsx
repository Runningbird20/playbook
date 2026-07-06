import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your playbooks",
  robots: { index: false, follow: false },
};

// Personal share links must never be cached or indexed.
export const dynamic = "force-dynamic";

export default function PlayerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-emerald-900">
        <div className="mx-auto flex w-full max-w-4xl items-center px-4 py-3">
          <span className="text-lg font-black tracking-tight text-white">▶ Playbook</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
