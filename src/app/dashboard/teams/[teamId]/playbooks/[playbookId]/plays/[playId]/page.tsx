import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionCoachId } from "@/lib/auth/session";
import { parseDiagram } from "@/lib/diagram/types";
import { PlayEditorLoader } from "@/components/editor/PlayEditorLoader";
import { PlayMeta } from "@/components/playbook/PlayMeta";

export default async function PlayEditorPage({
  params,
}: {
  params: Promise<{ teamId: string; playbookId: string; playId: string }>;
}) {
  const coachId = await getSessionCoachId();
  if (!coachId) redirect("/login");
  const { teamId, playbookId, playId } = await params;

  const play = await db.play.findFirst({
    where: {
      id: playId,
      playbookId,
      playbook: { teamId, team: { coachId } },
    },
    include: {
      playbook: {
        include: {
          team: {
            include: {
              players: { orderBy: [{ position: "asc" }, { jerseyNumber: "asc" }] },
            },
          },
        },
      },
    },
  });
  if (!play) notFound();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Link
          href={`/dashboard/teams/${teamId}/playbooks/${playbookId}`}
          className="shrink-0 text-sm text-slate-500 hover:text-slate-800"
        >
          ← {play.playbook.name}
        </Link>
        <PlayMeta playId={play.id} initialName={play.name} initialNotes={play.notes} />
      </div>
      <PlayEditorLoader
        playId={play.id}
        initialDiagram={parseDiagram(play.diagramData)}
        players={play.playbook.team.players.map((p) => ({
          id: p.id,
          name: p.name,
          jerseyNumber: p.jerseyNumber,
          position: p.position,
        }))}
      />
    </div>
  );
}
