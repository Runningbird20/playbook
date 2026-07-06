import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedTeam } from "@/lib/auth/guards";
import { playbookSchema } from "@/lib/validation/playbook";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ teamId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { teamId } = await params;
    await requireOwnedTeam(teamId, coachId);
    const playbooks = await db.playbook.findMany({
      where: { teamId },
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { plays: true, shares: true } } },
    });
    return NextResponse.json(playbooks);
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { teamId } = await params;
    await requireOwnedTeam(teamId, coachId);
    const data = playbookSchema.parse(await req.json());
    const playbook = await db.playbook.create({ data: { ...data, teamId } });
    return NextResponse.json(playbook, { status: 201 });
  });
}
