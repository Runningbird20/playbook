import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedTeam } from "@/lib/auth/guards";
import { teamSchema } from "@/lib/validation/team";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ teamId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { teamId } = await params;
    const team = await requireOwnedTeam(teamId, coachId);
    return NextResponse.json(team);
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { teamId } = await params;
    await requireOwnedTeam(teamId, coachId);
    const { name } = teamSchema.parse(await req.json());
    const team = await db.team.update({ where: { id: teamId }, data: { name } });
    return NextResponse.json(team);
  });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { teamId } = await params;
    await requireOwnedTeam(teamId, coachId);
    await db.team.delete({ where: { id: teamId } });
    return NextResponse.json({ ok: true });
  });
}
