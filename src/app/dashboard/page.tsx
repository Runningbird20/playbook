import { db } from "@/lib/db";
import { getSessionCoachId } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { TeamList } from "@/components/team/TeamList";

export default async function DashboardPage() {
  const coachId = await getSessionCoachId();
  if (!coachId) redirect("/login");

  const teams = await db.team.findMany({
    where: { coachId },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { players: true, playbooks: true } } },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Your teams</h1>
      <TeamList
        teams={teams.map((t) => ({
          id: t.id,
          name: t.name,
          playerCount: t._count.players,
          playbookCount: t._count.playbooks,
        }))}
      />
    </div>
  );
}
