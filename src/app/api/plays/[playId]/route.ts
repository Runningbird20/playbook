import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedPlay } from "@/lib/auth/guards";
import { playUpdateSchema } from "@/lib/validation/play";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ playId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playId } = await params;
    const play = await requireOwnedPlay(playId, coachId);
    return NextResponse.json(play);
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playId } = await params;
    await requireOwnedPlay(playId, coachId);
    const data = playUpdateSchema.parse(await req.json());
    const play = await db.play.update({ where: { id: playId }, data });
    return NextResponse.json(play);
  });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playId } = await params;
    await requireOwnedPlay(playId, coachId);
    await db.play.delete({ where: { id: playId } });
    return NextResponse.json({ ok: true });
  });
}
