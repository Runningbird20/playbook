"use client";

import { Group, Circle, Text } from "react-konva";
import type Konva from "konva";
import type { PlayerMarker } from "@/lib/diagram/types";

export const MARKER_RADIUS = 20;

/**
 * A roster player placed on the field: colored circle with jersey number
 * (or position) inside and the player's name underneath.
 */
export function PlayerMarkerNode({
  marker,
  color,
  jerseyText,
  name,
  selected,
  draggable,
  onDragEnd,
  onClick,
}: {
  marker: PlayerMarker;
  color: string;
  jerseyText: string;
  name: string;
  selected?: boolean;
  draggable?: boolean;
  onDragEnd?: (x: number, y: number) => void;
  onClick?: () => void;
}) {
  return (
    <Group
      x={marker.x}
      y={marker.y}
      draggable={draggable}
      onDragEnd={(e: Konva.KonvaEventObject<DragEvent>) =>
        onDragEnd?.(e.target.x(), e.target.y())
      }
      onClick={onClick}
      onTap={onClick}
    >
      <Circle
        radius={MARKER_RADIUS}
        fill={color}
        stroke={selected ? "#facc15" : "#ffffff"}
        strokeWidth={selected ? 4 : 2}
        shadowColor="black"
        shadowBlur={6}
        shadowOpacity={0.3}
      />
      <Text
        text={jerseyText}
        fontSize={jerseyText.length > 2 ? 12 : 15}
        fontStyle="bold"
        fill="#ffffff"
        width={MARKER_RADIUS * 2}
        height={MARKER_RADIUS * 2}
        offsetX={MARKER_RADIUS}
        offsetY={MARKER_RADIUS}
        align="center"
        verticalAlign="middle"
        listening={false}
      />
      <Text
        text={name}
        fontSize={12}
        fontStyle="bold"
        fill="#ffffff"
        y={MARKER_RADIUS + 4}
        offsetX={60}
        width={120}
        align="center"
        listening={false}
        shadowColor="black"
        shadowBlur={4}
        shadowOpacity={0.7}
      />
    </Group>
  );
}
