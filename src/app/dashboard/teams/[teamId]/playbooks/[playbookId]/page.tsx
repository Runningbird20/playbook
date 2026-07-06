import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionCoachId } from "@/lib/auth/session";
import { PlayList } from "@/components/playbook/PlayList";
import { ShareControls } from "@/components/playbook/ShareControls";

export default async function PlaybookPage({
  params,
}: {
  params: Promise<{ teamId: string; playbookId: string }>;
}) {
  const coachId = await getSessionCoachId();
  if (!coachId) redirect("/login");
  const { teamId, playbookId } = await params;

  const playbook = await db.playbook.findFirst({
    where: { id: playbookId, teamId, team: { coachId } },
    include: {
      plays: { orderBy: { order: "asc" } },
      shares: { select: { playerId: true } },
      team: {
        include: {
          players: { orderBy: [{ position: "asc" }, { jerseyNumber: "asc" }] },
        },
      },
    },
  });
  if (!playbook) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={`/dashboard/teams/${teamId}/playbooks`}
          className="text-sm text-slate-500 hover:text-slate-800"
        >
          ← Playbooks
        </Link>
        <h1 className="text-2xl font-bold">{playbook.name}</h1>
        {playbook.description && (
          <p className="mt-1 text-slate-600">{playbook.description}</p>
        )}
      </div>

      <PlayList
        teamId={teamId}
        playbookId={playbook.id}
        plays={playbook.plays.map((p) => ({ id: p.id, name: p.name, notes: p.notes }))}
      />

      <ShareControls
        playbookId={playbook.id}
        players={playbook.team.players.map((p) => ({
          id: p.id,
          name: p.name,
          jerseyNumber: p.jerseyNumber,
          position: p.position,
        }))}
        sharedPlayerIds={playbook.shares.map((s) => s.playerId)}
      />
    </div>
  );
}
