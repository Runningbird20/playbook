import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/auth";
import { handleRoute } from "@/lib/api";

export async function POST(req: NextRequest) {
  return handleRoute(async () => {
    const { email, password } = loginSchema.parse(await req.json());

    const coach = await db.coach.findUnique({ where: { email } });
    if (!coach || !(await verifyPassword(password, coach.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    await createSession(coach.id);
    return NextResponse.json({ id: coach.id, name: coach.name, email: coach.email });
  });
}
