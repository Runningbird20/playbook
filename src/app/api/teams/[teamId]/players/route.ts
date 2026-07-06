import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedTeam } from "@/lib/auth/guards";
import { playerSchema } from "@/lib/validation/player";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ teamId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { teamId } = await params;
    await requireOwnedTeam(teamId, coachId);
    const players = await db.player.findMany({
      where: { teamId },
      orderBy: [{ position: "asc" }, { jerseyNumber: "asc" }],
    });
    return NextResponse.json(players);
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { teamId } = await params;
    await requireOwnedTeam(teamId, coachId);
    const data = playerSchema.parse(await req.json());
    const player = await db.player.create({ data: { ...data, teamId } });
    return NextResponse.json(player, { status: 201 });
  });
}
