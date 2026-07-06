import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionCoachId } from "@/lib/auth/session";
import { Roster } from "@/components/roster/Roster";
import { TeamHeader } from "@/components/team/TeamHeader";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const coachId = await getSessionCoachId();
  if (!coachId) redirect("/login");
  const { teamId } = await params;

  const team = await db.team.findFirst({
    where: { id: teamId, coachId },
    include: {
      players: { orderBy: [{ position: "asc" }, { jerseyNumber: "asc" }] },
      _count: { select: { playbooks: true } },
    },
  });
  if (!team) notFound();

  return (
    <div className="space-y-8">
      <TeamHeader team={{ id: team.id, name: team.name }} />
      <div className="flex items-center gap-4">
        <Link
          href={`/dashboard/teams/${team.id}/playbooks`}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
        >
          Playbooks ({team._count.playbooks}) →
        </Link>
      </div>
      <Roster
        teamId={team.id}
        players={team.players.map((p) => ({
          id: p.id,
          name: p.name,
          jerseyNumber: p.jerseyNumber,
          position: p.position,
          shareToken: p.shareToken,
        }))}
      />
    </div>
  );
}
