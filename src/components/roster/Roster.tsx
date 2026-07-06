"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label, Card, ErrorText, EmptyState } from "@/components/ui";
import { FOOTBALL_POSITIONS } from "@/lib/validation/player";

export type RosterPlayer = {
  id: string;
  name: string;
  jerseyNumber: number | null;
  position: string;
  shareToken: string;
};

export function Roster({ teamId, players }: { teamId: string; players: RosterPlayer[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<RosterPlayer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function submitPlayer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const jersey = form.get("jerseyNumber") as string;
    const body = {
      name: form.get("name"),
      position: form.get("position"),
      jerseyNumber: jersey ? Number(jersey) : null,
    };
    const url = editing
      ? `/api/teams/${teamId}/players/${editing.id}`
      : `/api/teams/${teamId}/players`;
    const res = await fetch(url, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setEditing(null);
      (e.target as HTMLFormElement).reset?.();
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not save player");
    }
  }

  async function deletePlayer(player: RosterPlayer) {
    if (!confirm(`Remove ${player.name} from the roster? Their share link will stop working.`))
      return;
    await fetch(`/api/teams/${teamId}/players/${player.id}`, { method: "DELETE" });
    router.refresh();
  }

  async function copyLink(player: RosterPlayer) {
    const url = `${window.location.origin}/p/${player.shareToken}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(player.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function regenerateLink(player: RosterPlayer) {
    if (
      !confirm(
        `Generate a new link for ${player.name}? Their current link will stop working immediately.`,
      )
    )
      return;
    await fetch(`/api/teams/${teamId}/players/${player.id}/regenerate-token`, {
      method: "POST",
    });
    router.refresh();
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Roster</h2>

      <Card>
        <h3 className="mb-3 text-sm font-semibold text-slate-700">
          {editing ? `Edit ${editing.name}` : "Add a player"}
        </h3>
        <form
          key={editing?.id ?? "new"}
          onSubmit={submitPlayer}
          className="grid gap-3 sm:grid-cols-[1fr_110px_140px_auto]"
        >
          <div>
            <Label htmlFor="player-name">Name</Label>
            <Input
              id="player-name"
              name="name"
              required
              defaultValue={editing?.name ?? ""}
              placeholder="Jordan Smith"
            />
          </div>
          <div>
            <Label htmlFor="player-jersey">Jersey #</Label>
            <Input
              id="player-jersey"
              name="jerseyNumber"
              type="number"
              min={0}
              max={999}
              defaultValue={editing?.jerseyNumber ?? ""}
              placeholder="12"
            />
          </div>
          <div>
            <Label htmlFor="player-position">Position</Label>
            <Input
              id="player-position"
              name="position"
              required
              list="position-suggestions"
              defaultValue={editing?.position ?? ""}
              placeholder="QB"
            />
            <datalist id="position-suggestions">
              {FOOTBALL_POSITIONS.map((pos) => (
                <option key={pos} value={pos} />
              ))}
            </datalist>
          </div>
          <div className="flex items-end gap-2">
            <Button type="submit">{editing ? "Save" : "Add"}</Button>
            {editing && (
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
        <ErrorText>{error}</ErrorText>
      </Card>

      {players.length === 0 ? (
        <EmptyState
          title="No players yet"
          hint="Add each player with their position — you'll drag them onto plays when designing your playbook."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Player link</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {players.map((player) => (
                <tr key={player.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-slate-500">
                    {player.jerseyNumber ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-medium">{player.name}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {player.position}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => copyLink(player)}>
                        {copiedId === player.id ? "Copied!" : "Copy link"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => regenerateLink(player)}>
                        Regenerate
                      </Button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setEditing(player)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deletePlayer(player)}>
                        Remove
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
