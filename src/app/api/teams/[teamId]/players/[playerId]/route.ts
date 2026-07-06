import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedPlayer } from "@/lib/auth/guards";
import { playerSchema } from "@/lib/validation/player";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ teamId: string; playerId: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playerId } = await params;
    await requireOwnedPlayer(playerId, coachId);
    const data = playerSchema.parse(await req.json());
    const player = await db.player.update({ where: { id: playerId }, data });
    return NextResponse.json(player);
  });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playerId } = await params;
    await requireOwnedPlayer(playerId, coachId);
    await db.player.delete({ where: { id: playerId } });
    return NextResponse.json({ ok: true });
  });
}
