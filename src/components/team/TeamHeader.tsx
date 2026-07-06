"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui";

export function TeamHeader({ team }: { team: { id: string; name: string } }) {
  const router = useRouter();

  async function deleteTeam() {
    if (
      !confirm(
        `Delete "${team.name}"? This permanently deletes its roster, playbooks, plays, and share links.`,
      )
    )
      return;
    const res = await fetch(`/api/teams/${team.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="flex items-center justify-between">
      <div>
        <Link href="/dashboard" className="text-sm text-slate-500 hover:text-slate-800">
          ← All teams
        </Link>
        <h1 className="text-2xl font-bold">{team.name}</h1>
      </div>
      <Button variant="danger" size="sm" onClick={deleteTeam}>
        Delete team
      </Button>
    </div>
  );
}
