"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Input, Label, Card, ErrorText, EmptyState } from "@/components/ui";

type PlaybookSummary = {
  id: string;
  name: string;
  description: string | null;
  playCount: number;
  shareCount: number;
};

export function PlaybookList({
  teamId,
  playbooks,
}: {
  teamId: string;
  playbooks: PlaybookSummary[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function createPlaybook(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch(`/api/teams/${teamId}/playbooks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description") || undefined,
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      const pb = await res.json();
      router.push(`/dashboard/teams/${teamId}/playbooks/${pb.id}`);
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not create playbook");
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">New playbook</h2>
        <form onSubmit={createPlaybook} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <div>
            <Label htmlFor="pb-name">Name</Label>
            <Input id="pb-name" name="name" required placeholder="Red Zone Offense" />
          </div>
          <div>
            <Label htmlFor="pb-desc">Description (optional)</Label>
            <Input id="pb-desc" name="description" placeholder="Plays inside the 20" />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={submitting}>
              Create
            </Button>
          </div>
        </form>
        <ErrorText>{error}</ErrorText>
      </Card>

      {playbooks.length === 0 ? (
        <EmptyState
          title="No playbooks yet"
          hint="Create a playbook, add plays with the visual designer, then share it with your players."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {playbooks.map((pb) => (
            <Link key={pb.id} href={`/dashboard/teams/${teamId}/playbooks/${pb.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <h3 className="font-bold text-slate-900">{pb.name}</h3>
                {pb.description && (
                  <p className="mt-1 text-sm text-slate-600">{pb.description}</p>
                )}
                <p className="mt-2 text-sm text-slate-500">
                  {pb.playCount} play{pb.playCount === 1 ? "" : "s"} · shared with{" "}
                  {pb.shareCount} player{pb.shareCount === 1 ? "" : "s"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
