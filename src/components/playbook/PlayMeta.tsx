"use client";

import { useState } from "react";
import { Input } from "@/components/ui";

/** Inline-editable play name and notes; saves on blur. */
export function PlayMeta({
  playId,
  initialName,
  initialNotes,
}: {
  playId: string;
  initialName: string;
  initialNotes: string | null;
}) {
  const [name, setName] = useState(initialName);
  const [notes, setNotes] = useState(initialNotes ?? "");

  async function save(field: "name" | "notes", value: string) {
    if (field === "name" && !value.trim()) {
      setName(initialName);
      return;
    }
    await fetch(`/api/plays/${playId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: field === "notes" ? value.trim() || null : value.trim() }),
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => save("name", name)}
        className="rounded-lg border border-transparent bg-transparent px-2 py-1 text-2xl font-bold text-slate-900 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:outline-none"
        aria-label="Play name"
      />
      <Input
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={() => save("notes", notes)}
        placeholder="Notes (e.g. audible vs man coverage)"
        className="sm:max-w-xs"
        aria-label="Play notes"
      />
    </div>
  );
}
