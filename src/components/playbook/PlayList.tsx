"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Input, Label, Card, ErrorText, EmptyState } from "@/components/ui";

type PlaySummary = { id: string; name: string; notes: string | null };

export function PlayList({
  teamId,
  playbookId,
  plays,
}: {
  teamId: string;
  playbookId: string;
  plays: PlaySummary[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function createPlay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch(`/api/playbooks/${playbookId}/plays`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.get("name") }),
    });
    setSubmitting(false);
    if (res.ok) {
      const play = await res.json();
      router.push(`/dashboard/teams/${teamId}/playbooks/${playbookId}/plays/${play.id}`);
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not create play");
    }
  }

  async function deletePlay(play: PlaySummary) {
    if (!confirm(`Delete play "${play.name}"?`)) return;
    await fetch(`/api/plays/${play.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Plays</h2>
      <Card>
        <form onSubmit={createPlay} className="flex items-end gap-3">
          <div className="flex-1">
            <Label htmlFor="play-name">New play</Label>
            <Input id="play-name" name="name" required placeholder="Slant Right" />
          </div>
          <Button type="submit" disabled={submitting}>
            Create &amp; design
          </Button>
        </form>
        <ErrorText>{error}</ErrorText>
      </Card>

      {plays.length === 0 ? (
        <EmptyState
          title="No plays yet"
          hint="Create a play and you'll be taken straight to the field to design it."
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
          {plays.map((play, i) => (
            <li key={play.id} className="flex items-center justify-between px-4 py-3">
              <Link
                href={`/dashboard/teams/${teamId}/playbooks/${playbookId}/plays/${play.id}`}
                className="flex-1"
              >
                <span className="mr-3 font-mono text-xs text-slate-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-slate-900 hover:text-emerald-700">
                  {play.name}
                </span>
                {play.notes && (
                  <span className="ml-3 text-sm text-slate-500">{play.notes}</span>
                )}
              </Link>
              <Button size="sm" variant="ghost" onClick={() => deletePlay(play)}>
                Delete
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
