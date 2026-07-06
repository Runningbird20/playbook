import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { signupSchema } from "@/lib/validation/auth";
import { handleRoute } from "@/lib/api";

export async function POST(req: NextRequest) {
  return handleRoute(async () => {
    const { name, email, password } = signupSchema.parse(await req.json());

    const existing = await db.coach.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 },
      );
    }

    const coach = await db.coach.create({
      data: { name, email, passwordHash: await hashPassword(password) },
    });

    await createSession(coach.id);
    return NextResponse.json({ id: coach.id, name: coach.name, email: coach.email });
  });
}
