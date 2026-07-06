"use client";

import dynamic from "next/dynamic";
import type { DiagramData } from "@/lib/diagram/types";
import type { EditorPlayer } from "./PlayEditor";

// Konva needs the DOM — load the editor client-side only.
const PlayEditor = dynamic(() => import("./PlayEditor").then((m) => m.PlayEditor), {
  ssr: false,
  loading: () => (
    <div className="flex h-96 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm text-slate-400">
      Loading field…
    </div>
  ),
});

export function PlayEditorLoader(props: {
  playId: string;
  initialDiagram: DiagramData;
  players: EditorPlayer[];
}) {
  return <PlayEditor {...props} />;
}
