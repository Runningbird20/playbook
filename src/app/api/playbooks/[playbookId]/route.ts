import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedPlaybook } from "@/lib/auth/guards";
import { playbookSchema } from "@/lib/validation/playbook";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ playbookId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playbookId } = await params;
    const playbook = await requireOwnedPlaybook(playbookId, coachId);
    return NextResponse.json(playbook);
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playbookId } = await params;
    await requireOwnedPlaybook(playbookId, coachId);
    const data = playbookSchema.parse(await req.json());
    const playbook = await db.playbook.update({ where: { id: playbookId }, data });
    return NextResponse.json(playbook);
  });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playbookId } = await params;
    await requireOwnedPlaybook(playbookId, coachId);
    await db.playbook.delete({ where: { id: playbookId } });
    return NextResponse.json({ ok: true });
  });
}
