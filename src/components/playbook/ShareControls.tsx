"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, ErrorText } from "@/components/ui";

type SharePlayer = {
  id: string;
  name: string;
  jerseyNumber: number | null;
  position: string;
};

export function ShareControls({
  playbookId,
  players,
  sharedPlayerIds,
}: {
  playbookId: string;
  players: SharePlayer[];
  sharedPlayerIds: string[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set(sharedPlayerIds));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    selected.size !== sharedPlayerIds.length ||
    sharedPlayerIds.some((id) => !selected.has(id));

  function toggle(id: string) {
    setSaved(false);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/playbooks/${playbookId}/shares`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerIds: [...selected] }),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not update sharing");
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Share with players</h2>
      <Card>
        {players.length === 0 ? (
          <p className="text-sm text-slate-500">
            Add players to your roster first — then you can share this playbook with them.
          </p>
        ) : (
          <>
            <p className="mb-3 text-sm text-slate-500">
              Selected players can view this playbook through their personal link (found on
              the roster page).
            </p>
            <div className="flex flex-wrap gap-2">
              {players.map((player) => {
                const on = selected.has(player.id);
                return (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => toggle(player.id)}
                    className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                      on
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-emerald-600"
                    }`}
                  >
                    {player.jerseyNumber != null && `#${player.jerseyNumber} `}
                    {player.name} · {player.position}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <Button onClick={save} disabled={saving || !dirty}>
                {saving ? "Saving…" : "Save sharing"}
              </Button>
              {saved && !dirty && (
                <span className="text-sm font-medium text-emerald-700">Sharing updated ✓</span>
              )}
            </div>
            <ErrorText>{error}</ErrorText>
          </>
        )}
      </Card>
    </section>
  );
}
