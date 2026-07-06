"use client";

import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Arrow } from "react-konva";
import { DiagramData, FIELD_WIDTH, FIELD_HEIGHT } from "@/lib/diagram/types";
import { colorForPosition } from "@/lib/diagram/colors";
import { FieldBackground } from "./FieldBackground";
import { PlayerMarkerNode } from "./PlayerMarkerNode";

export type ViewerPlayer = {
  id: string;
  name: string;
  jerseyNumber: number | null;
  position: string;
};

/** Non-interactive rendering of a play diagram, reusing the editor's visuals. */
export function ReadOnlyDiagram({
  diagram,
  players,
}: {
  diagram: DiagramData;
  players: ViewerPlayer[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const scale = containerWidth / FIELD_WIDTH;
  const playersById = new Map(players.map((p) => [p.id, p]));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-xl border border-slate-300 shadow-md"
    >
      <Stage
        width={containerWidth}
        height={FIELD_HEIGHT * scale}
        scaleX={scale}
        scaleY={scale}
        listening={false}
      >
        <Layer>
          <FieldBackground />
        </Layer>
        <Layer>
          {diagram.routes.map((route) => (
            <Arrow
              key={route.id}
              points={route.points}
              stroke={route.color}
              fill={route.color}
              strokeWidth={4}
              dash={route.style === "dashed" ? [12, 8] : undefined}
              pointerLength={14}
              pointerWidth={12}
              lineCap="round"
              lineJoin="round"
            />
          ))}
          {diagram.markers.map((marker) => {
            const player = playersById.get(marker.playerId);
            return (
              <PlayerMarkerNode
                key={marker.id}
                marker={marker}
                color={
                  marker.color ?? (player ? colorForPosition(player.position) : "#334155")
                }
                jerseyText={
                  player
                    ? player.jerseyNumber != null
                      ? String(player.jerseyNumber)
                      : player.position
                    : "?"
                }
                name={player?.name ?? marker.label}
              />
            );
          })}
        </Layer>
      </Stage>
    </div>
  );
}
