"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Input, Card, ErrorText, EmptyState } from "@/components/ui";

type TeamSummary = {
  id: string;
  name: string;
  playerCount: number;
  playbookCount: number;
};

export function TeamList({ teams }: { teams: TeamSummary[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function createTeam(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await fetch("/api/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setSubmitting(false);
    if (res.ok) {
      setName("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not create team");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createTeam} className="flex max-w-md gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New team name (e.g. Eastside Eagles)"
          required
        />
        <Button type="submit" disabled={submitting}>
          Add team
        </Button>
      </form>
      <ErrorText>{error}</ErrorText>

      {teams.length === 0 ? (
        <EmptyState
          title="No teams yet"
          hint="Create your first team above, then add players and build a playbook."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Link key={team.id} href={`/dashboard/teams/${team.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <h2 className="font-bold text-slate-900">{team.name}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {team.playerCount} player{team.playerCount === 1 ? "" : "s"} ·{" "}
                  {team.playbookCount} playbook{team.playbookCount === 1 ? "" : "s"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
