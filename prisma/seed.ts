/**
 * Seeds a demo coach with a team, roster, and one playbook.
 * Run with: npx tsx prisma/seed.ts
 * Login: demo@playbook.local / demopassword
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const db = new PrismaClient({ adapter });

async function main() {
  const email = "demo@playbook.local";
  const existing = await db.coach.findUnique({ where: { email } });
  if (existing) {
    console.log("Demo coach already exists — skipping seed.");
    return;
  }

  const coach = await db.coach.create({
    data: {
      email,
      name: "Demo Coach",
      passwordHash: await bcrypt.hash("demopassword", 12),
    },
  });

  const team = await db.team.create({
    data: { name: "Demo Dolphins", coachId: coach.id },
  });

  const roster: Array<[string, number, string]> = [
    ["Jordan Smith", 12, "QB"],
    ["Chris Doyle", 22, "RB"],
    ["Malik Reed", 80, "WR"],
    ["Sam Ortiz", 84, "WR"],
    ["Tony Ward", 88, "TE"],
  ];
  for (const [name, jerseyNumber, position] of roster) {
    await db.player.create({ data: { name, jerseyNumber, position, teamId: team.id } });
  }

  await db.playbook.create({
    data: {
      name: "Base Offense",
      description: "Starter plays for the season",
      teamId: team.id,
    },
  });

  console.log("Seeded demo coach: demo@playbook.local / demopassword");
}

main().finally(() => db.$disconnect());
