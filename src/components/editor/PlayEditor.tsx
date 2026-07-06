"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Stage, Layer, Line, Arrow, Circle } from "react-konva";
import type Konva from "konva";
import { nanoid } from "nanoid";
import {
  DiagramData,
  PlayerMarker,
  Route,
  FIELD_WIDTH,
  FIELD_HEIGHT,
  SCRIMMAGE_Y,
} from "@/lib/diagram/types";
import { colorForPosition, ROUTE_COLORS } from "@/lib/diagram/colors";
import { FieldBackground } from "./FieldBackground";
import { PlayerMarkerNode, MARKER_RADIUS } from "./PlayerMarkerNode";
import { Button } from "@/components/ui";

export type EditorPlayer = {
  id: string;
  name: string;
  jerseyNumber: number | null;
  position: string;
};

type Selection = { type: "marker" | "route"; id: string } | null;

type DraftRoute = { markerId: string; points: number[] };

function jerseyText(p: EditorPlayer) {
  return p.jerseyNumber != null ? String(p.jerseyNumber) : p.position;
}

export function PlayEditor({
  playId,
  initialDiagram,
  players,
}: {
  playId: string;
  initialDiagram: DiagramData;
  players: EditorPlayer[];
}) {
  const [diagram, setDiagram] = useState<DiagramData>(initialDiagram);
  const [mode, setMode] = useState<"select" | "route">("select");
  const [selection, setSelection] = useState<Selection>(null);
  const [draft, _setDraft] = useState<DraftRoute | null>(null);
  // Konva fires click + dblclick in quick succession; handlers need the
  // latest draft, not the closure from the last render.
  const draftRef = useRef<DraftRoute | null>(null);
  const setDraft = useCallback(
    (v: DraftRoute | null | ((d: DraftRoute | null) => DraftRoute | null)) => {
      const next = typeof v === "function" ? v(draftRef.current) : v;
      draftRef.current = next;
      _setDraft(next);
    },
    [],
  );
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [routeColor, setRouteColor] = useState(ROUTE_COLORS[0]);
  const [routeStyle, setRouteStyle] = useState<"solid" | "dashed">("solid");
  const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty" | "error">("saved");

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const scale = containerWidth / FIELD_WIDTH;

  const playersById = useMemo(
    () => new Map(players.map((p) => [p.id, p])),
    [players],
  );
  const placedPlayerIds = useMemo(
    () => new Set(diagram.markers.map((m) => m.playerId)),
    [diagram.markers],
  );
  const availablePlayers = players.filter((p) => !placedPlayerIds.has(p.id));

  // Responsive stage width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Debounced autosave
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setSaveState("dirty");
    const timer = setTimeout(async () => {
      setSaveState("saving");
      const res = await fetch(`/api/plays/${playId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diagramData: diagram }),
      });
      setSaveState(res.ok ? "saved" : "error");
    }, 1000);
    return () => clearTimeout(timer);
  }, [diagram, playId]);

  const update = useCallback((fn: (d: DiagramData) => DiagramData) => {
    setDiagram((d) => fn(d));
  }, []);

  function addPlayer(player: EditorPlayer, x?: number, y?: number) {
    const markerId = nanoid(8);
    update((d) => {
      if (d.markers.some((m) => m.playerId === player.id)) return d;
      const idx = d.markers.length;
      const marker: PlayerMarker = {
        id: markerId,
        playerId: player.id,
        x: x ?? 150 + (idx % 8) * 100,
        y: y ?? SCRIMMAGE_Y + 60 + Math.floor(idx / 8) * 70,
        label: `${player.jerseyNumber != null ? `#${player.jerseyNumber} ` : ""}${player.position} ${player.name}`,
        color: colorForPosition(player.position),
      };
      return { ...d, markers: [...d.markers, marker] };
    });
    setSelection({ type: "marker", id: markerId });
  }

  function moveMarker(id: string, x: number, y: number) {
    update((d) => ({
      ...d,
      markers: d.markers.map((m) => (m.id === id ? { ...m, x, y } : m)),
    }));
  }

  const deleteSelection = useCallback(() => {
    setSelection((sel) => {
      if (!sel) return sel;
      update((d) =>
        sel.type === "marker"
          ? {
              ...d,
              markers: d.markers.filter((m) => m.id !== sel.id),
              routes: d.routes.filter((r) => r.markerId !== sel.id),
            }
          : { ...d, routes: d.routes.filter((r) => r.id !== sel.id) },
      );
      return null;
    });
  }, [update]);

  // Keyboard: delete selection, escape cancels draft/selection
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      if (e.key === "Delete" || e.key === "Backspace") deleteSelection();
      if (e.key === "Escape") {
        setDraft(null);
        setSelection(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteSelection, setDraft]);

  function stagePoint(e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return null;
    return { x: pos.x / scale, y: pos.y / scale };
  }

  function commitDraft() {
    const d = draftRef.current;
    if (d) {
      // Drop consecutive duplicate points (double-click adds the last point twice).
      const pts: number[] = [];
      for (let i = 0; i < d.points.length; i += 2) {
        const n = pts.length;
        if (n < 2 || pts[n - 2] !== d.points[i] || pts[n - 1] !== d.points[i + 1]) {
          pts.push(d.points[i], d.points[i + 1]);
        }
      }
      if (pts.length >= 4) {
        const route: Route = {
          id: nanoid(8),
          markerId: d.markerId,
          points: pts,
          style: routeStyle,
          color: routeColor,
          arrow: true,
        };
        update((dd) => ({ ...dd, routes: [...dd.routes, route] }));
      }
    }
    setDraft(null);
  }

  function onMarkerClick(marker: PlayerMarker) {
    if (mode === "route") {
      if (!draft) {
        setDraft({ markerId: marker.id, points: [marker.x, marker.y] });
      }
    } else {
      setSelection({ type: "marker", id: marker.id });
    }
  }

  function onStageClick(e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    const pt = stagePoint(e);
    if (!pt) return;
    if (mode === "route" && draft) {
      setDraft((d) => (d ? { ...d, points: [...d.points, pt.x, pt.y] } : d));
      return;
    }
    // Clicking empty field in select mode clears selection
    if (e.target === e.target.getStage() || e.target.getParent()?.attrs?.listening === false) {
      setSelection(null);
    }
  }

  function onStageDblClick() {
    const d = draftRef.current;
    if (mode !== "route" || !d) return;
    // Fast clicks at different spots also fire dblclick — only finish when
    // the last two clicks landed in (roughly) the same place.
    const n = d.points.length;
    if (n >= 6) {
      const dx = d.points[n - 2] - d.points[n - 4];
      const dy = d.points[n - 1] - d.points[n - 3];
      if (Math.hypot(dx, dy) > 15) return;
    }
    commitDraft();
  }

  // HTML5 drag & drop from the palette
  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const playerId = e.dataTransfer.getData("text/player-id");
    const player = playersById.get(playerId);
    if (!player || placedPlayerIds.has(playerId)) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;
    addPlayer(player, x, y);
  }

  const saveLabel = {
    saved: "All changes saved",
    saving: "Saving…",
    dirty: "Unsaved changes",
    error: "Save failed — retrying on next change",
  }[saveState];

  return (
    <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
      {/* Palette */}
      <aside className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            Roster — drag onto field
          </h3>
          {availablePlayers.length === 0 ? (
            <p className="text-sm text-slate-400">
              {players.length === 0
                ? "No players on this team yet. Add them on the roster page."
                : "Everyone is on the field."}
            </p>
          ) : (
            <ul className="space-y-1.5">
              {availablePlayers.map((p) => (
                <li key={p.id}>
                  <button
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/player-id", p.id)}
                    onClick={() => addPlayer(p)}
                    className="flex w-full cursor-grab items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-left text-sm hover:border-emerald-500 hover:bg-emerald-50 active:cursor-grabbing"
                    title="Drag onto the field, or click to place"
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: colorForPosition(p.position) }}
                    >
                      {jerseyText(p)}
                    </span>
                    <span className="truncate font-medium text-slate-800">{p.name}</span>
                    <span className="ml-auto text-xs text-slate-400">{p.position}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Route tools */}
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Tools</h3>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant={mode === "select" ? "primary" : "secondary"}
              onClick={() => {
                setMode("select");
                setDraft(null);
              }}
            >
              ✥ Move
            </Button>
            <Button
              size="sm"
              variant={mode === "route" ? "primary" : "secondary"}
              onClick={() => {
                setMode("route");
                setSelection(null);
              }}
            >
              ↗ Route
            </Button>
          </div>
          {mode === "route" && (
            <>
              <p className="text-xs leading-relaxed text-slate-500">
                Click a player to start a route, click to add points, double-click to
                finish.
              </p>
              <div className="flex items-center gap-1.5">
                {ROUTE_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setRouteColor(c)}
                    className={`h-6 w-6 rounded-full border-2 ${
                      routeColor === c ? "border-slate-900" : "border-slate-200"
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Route color ${c}`}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant={routeStyle === "solid" ? "primary" : "secondary"}
                  onClick={() => setRouteStyle("solid")}
                >
                  ── Solid
                </Button>
                <Button
                  size="sm"
                  variant={routeStyle === "dashed" ? "primary" : "secondary"}
                  onClick={() => setRouteStyle("dashed")}
                >
                  ┄ Dashed
                </Button>
              </div>
              {draft && (
                <Button size="sm" onClick={() => commitDraft()} className="w-full">
                  Finish route
                </Button>
              )}
            </>
          )}
          {selection && mode === "select" && (
            <Button size="sm" variant="danger" onClick={deleteSelection} className="w-full">
              Delete selected {selection.type}
            </Button>
          )}
        </div>

        <p className="px-1 text-xs text-slate-400">{saveLabel}</p>
      </aside>

      {/* Field */}
      <div
        ref={containerRef}
        className="overflow-hidden rounded-xl border border-slate-300 shadow-md"
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        <Stage
          width={containerWidth}
          height={FIELD_HEIGHT * scale}
          scaleX={scale}
          scaleY={scale}
          onClick={onStageClick}
          onTap={onStageClick}
          onDblClick={onStageDblClick}
          onDblTap={onStageDblClick}
          onMouseMove={(e) => {
            if (mode === "route" && draft) setCursor(stagePoint(e));
          }}
          style={{ cursor: mode === "route" ? "crosshair" : "default" }}
        >
          <Layer>
            <FieldBackground />
          </Layer>
          <Layer>
            {/* Committed routes */}
            {diagram.routes.map((route) => (
              <Arrow
                key={route.id}
                points={route.points}
                stroke={route.color}
                fill={route.color}
                strokeWidth={selection?.type === "route" && selection.id === route.id ? 6 : 4}
                dash={route.style === "dashed" ? [12, 8] : undefined}
                pointerLength={14}
                pointerWidth={12}
                lineCap="round"
                lineJoin="round"
                hitStrokeWidth={20}
                shadowColor="black"
                shadowBlur={selection?.type === "route" && selection.id === route.id ? 8 : 0}
                onClick={(e) => {
                  if (mode === "select") {
                    e.cancelBubble = true;
                    setSelection({ type: "route", id: route.id });
                  }
                }}
              />
            ))}
            {/* Draft route preview */}
            {draft && (
              <>
                <Line
                  points={
                    cursor ? [...draft.points, cursor.x, cursor.y] : draft.points
                  }
                  stroke={routeColor}
                  strokeWidth={3}
                  dash={[6, 6]}
                  opacity={0.8}
                  listening={false}
                />
                {Array.from({ length: draft.points.length / 2 }, (_, i) => (
                  <Circle
                    key={i}
                    x={draft.points[i * 2]}
                    y={draft.points[i * 2 + 1]}
                    radius={4}
                    fill={routeColor}
                    listening={false}
                  />
                ))}
              </>
            )}
            {/* Player markers */}
            {diagram.markers.map((marker) => {
              const player = playersById.get(marker.playerId);
              return (
                <PlayerMarkerNode
                  key={marker.id}
                  marker={marker}
                  color={
                    marker.color ??
                    (player ? colorForPosition(player.position) : "#334155")
                  }
                  jerseyText={player ? jerseyText(player) : "?"}
                  name={player?.name ?? marker.label}
                  selected={selection?.type === "marker" && selection.id === marker.id}
                  draggable={mode === "select"}
                  onDragEnd={(x, y) => {
                    // keep markers on the field
                    const cx = Math.min(Math.max(x, MARKER_RADIUS), FIELD_WIDTH - MARKER_RADIUS);
                    const cy = Math.min(Math.max(y, MARKER_RADIUS), FIELD_HEIGHT - MARKER_RADIUS);
                    moveMarker(marker.id, cx, cy);
                  }}
                  onClick={() => onMarkerClick(marker)}
                />
              );
            })}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
