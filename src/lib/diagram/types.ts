/**
 * Serialized play diagram stored in Play.diagramData.
 * Coordinates are in the field's own space (field.width x field.height);
 * renderers scale the Stage to fit their container.
 */
export type DiagramData = {
  version: 1;
  field: { width: number; height: number };
  markers: PlayerMarker[];
  routes: Route[];
};

export type PlayerMarker = {
  id: string;
  playerId: string;
  x: number;
  y: number;
  /** Snapshot at placement time, e.g. "12 · QB" — plays keep showing what was drawn. */
  label: string;
  color?: string;
};

export type Route = {
  id: string;
  /** The marker this route starts from. */
  markerId: string;
  /** Flat [x1, y1, x2, y2, ...] — matches Konva Line/Arrow points. */
  points: number[];
  style: "solid" | "dashed";
  color: string;
  arrow: boolean;
};

/**
 * Landscape play-diagram canvas: full field width (53.3yd) across,
 * ~32yd of depth. Line of scrimmage sits at SCRIMMAGE_Y; offense
 * lines up below it and routes are drawn upfield.
 */
export const FIELD_WIDTH = 1000;
export const FIELD_HEIGHT = 600;
export const SCRIMMAGE_Y = 400;
/** Canvas px per yard (1000px / 53.3yd). */
export const PX_PER_YARD = FIELD_WIDTH / 53.3;

export function emptyDiagram(): DiagramData {
  return {
    version: 1,
    field: { width: FIELD_WIDTH, height: FIELD_HEIGHT },
    markers: [],
    routes: [],
  };
}

/** Best-effort parse of a stored diagram; falls back to an empty one. */
export function parseDiagram(data: unknown): DiagramData {
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    Array.isArray((data as DiagramData).markers) &&
    Array.isArray((data as DiagramData).routes)
  ) {
    return data as DiagramData;
  }
  return emptyDiagram();
}
