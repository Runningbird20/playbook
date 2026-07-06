import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedPlaybook, HttpError } from "@/lib/auth/guards";
import { shareUpdateSchema } from "@/lib/validation/share";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ playbookId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playbookId } = await params;
    await requireOwnedPlaybook(playbookId, coachId);
    const shares = await db.playbookShare.findMany({
      where: { playbookId },
      select: { playerId: true, sharedAt: true },
    });
    return NextResponse.json(shares);
  });
}

/** Replaces the set of players this playbook is shared with. */
export async function PUT(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playbookId } = await params;
    const playbook = await requireOwnedPlaybook(playbookId, coachId);
    const { playerIds } = shareUpdateSchema.parse(await req.json());

    // Every player must be on this playbook's team.
    const validCount = await db.player.count({
      where: { id: { in: playerIds }, teamId: playbook.teamId },
    });
    if (validCount !== new Set(playerIds).size) {
      throw new HttpError(400, "One or more players are not on this team");
    }

    await db.$transaction([
      db.playbookShare.deleteMany({
        where: { playbookId, playerId: { notIn: playerIds } },
      }),
      ...playerIds.map((playerId) =>
        db.playbookShare.upsert({
          where: { playbookId_playerId: { playbookId, playerId } },
          create: { playbookId, playerId },
          update: {},
        }),
      ),
    ]);

    return NextResponse.json({ ok: true, sharedWith: playerIds.length });
  });
}
