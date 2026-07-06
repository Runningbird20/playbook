import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach } from "@/lib/auth/guards";
import { teamSchema } from "@/lib/validation/team";
import { handleRoute } from "@/lib/api";

export async function GET() {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const teams = await db.team.findMany({
      where: { coachId },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(teams);
  });
}

export async function POST(req: NextRequest) {
  return handleRoute(async () => {
    const coachId = await requireCoach();
    const { name } = teamSchema.parse(await req.json());
    const team = await db.team.create({ data: { name, coachId } });
    return NextResponse.json(team, { status: 201 });
  });
}
