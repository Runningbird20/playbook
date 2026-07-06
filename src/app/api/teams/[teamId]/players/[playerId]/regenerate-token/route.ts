import { NextRequest, NextResponse } from "next/server";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedPlayer } from "@/lib/auth/guards";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ teamId: string; playerId: string }> };

/** Invalidates a player's share link by issuing a fresh token. */
export async function POST(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playerId } = await params;
    await requireOwnedPlayer(playerId, coachId);
    const player = await db.player.update({
      where: { id: playerId },
      data: { shareToken: createId() },
    });
    return NextResponse.json(player);
  });
}
