"use client";

import dynamic from "next/dynamic";
import type { DiagramData } from "@/lib/diagram/types";
import type { ViewerPlayer } from "./ReadOnlyDiagram";

const ReadOnlyDiagram = dynamic(
  () => import("./ReadOnlyDiagram").then((m) => m.ReadOnlyDiagram),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm text-slate-400">
        Loading field…
      </div>
    ),
  },
);

export function ReadOnlyDiagramLoader(props: {
  diagram: DiagramData;
  players: ViewerPlayer[];
}) {
  return <ReadOnlyDiagram {...props} />;
}
