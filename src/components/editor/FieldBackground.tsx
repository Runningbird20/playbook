"use client";

import { Rect, Line, Text, Group } from "react-konva";
import { FIELD_WIDTH, FIELD_HEIGHT, SCRIMMAGE_Y, PX_PER_YARD } from "@/lib/diagram/types";

const TURF = "#2d7a3a";
const TURF_STRIPE = "#2a7136";
const LINE_COLOR = "rgba(255,255,255,0.75)";
const HASH_COLOR = "rgba(255,255,255,0.5)";

/**
 * Football field drawn natively in Konva: turf stripes every 5 yards,
 * yard lines, hash marks, and a highlighted line of scrimmage.
 */
export function FieldBackground() {
  const fiveYards = PX_PER_YARD * 5;
  const yardLineYs: number[] = [];
  for (let y = SCRIMMAGE_Y % fiveYards; y < FIELD_HEIGHT; y += fiveYards) {
    yardLineYs.push(y);
  }

  // Hash marks: two columns, NFL-ish placement at ~23.6yd from each sideline.
  const hashX1 = PX_PER_YARD * 23.6;
  const hashX2 = FIELD_WIDTH - PX_PER_YARD * 23.6;
  const hashYs: number[] = [];
  for (let y = SCRIMMAGE_Y % PX_PER_YARD; y < FIELD_HEIGHT; y += PX_PER_YARD) {
    hashYs.push(y);
  }

  return (
    <Group listening={false}>
      <Rect x={0} y={0} width={FIELD_WIDTH} height={FIELD_HEIGHT} fill={TURF} />
      {yardLineYs.map((y, i) =>
        i % 2 === 0 ? (
          <Rect
            key={`stripe-${y}`}
            x={0}
            y={y}
            width={FIELD_WIDTH}
            height={fiveYards}
            fill={TURF_STRIPE}
          />
        ) : null,
      )}
      {yardLineYs.map((y) => (
        <Line
          key={`yard-${y}`}
          points={[0, y, FIELD_WIDTH, y]}
          stroke={LINE_COLOR}
          strokeWidth={2}
        />
      ))}
      {hashYs.map((y) => (
        <Group key={`hash-${y}`}>
          <Line points={[hashX1 - 6, y, hashX1 + 6, y]} stroke={HASH_COLOR} strokeWidth={1.5} />
          <Line points={[hashX2 - 6, y, hashX2 + 6, y]} stroke={HASH_COLOR} strokeWidth={1.5} />
        </Group>
      ))}
      {/* Line of scrimmage */}
      <Line
        points={[0, SCRIMMAGE_Y, FIELD_WIDTH, SCRIMMAGE_Y]}
        stroke="#facc15"
        strokeWidth={3}
        dash={[14, 8]}
      />
      <Text
        x={10}
        y={SCRIMMAGE_Y + 8}
        text="LOS"
        fontSize={16}
        fontStyle="bold"
        fill="#facc15"
        opacity={0.9}
      />
      {/* Sidelines */}
      <Rect
        x={0}
        y={0}
        width={FIELD_WIDTH}
        height={FIELD_HEIGHT}
        stroke="#ffffff"
        strokeWidth={4}
      />
    </Group>
  );
}
