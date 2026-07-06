import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach, requireOwnedPlaybook } from "@/lib/auth/guards";
import { playCreateSchema } from "@/lib/validation/play";
import { emptyDiagram } from "@/lib/diagram/types";
import { handleRoute } from "@/lib/api";

type Params = { params: Promise<{ playbookId: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { playbookId } = await params;
    await requireOwnedPlaybook(playbookId, coachId);
    const data = playCreateSchema.parse(await req.json());

    const last = await db.play.findFirst({
      where: { playbookId },
      orderBy: { order: "desc" },
      select: { order: true },
    });

    const play = await db.play.create({
      data: {
        ...data,
        playbookId,
        order: (last?.order ?? -1) + 1,
        diagramData: emptyDiagram(),
      },
    });
    return NextResponse.json(play, { status: 201 });
  });
}
