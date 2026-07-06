import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { parseDiagram } from "@/lib/diagram/types";
import { ReadOnlyDiagramLoader } from "@/components/editor/ReadOnlyDiagramLoader";

export default async function PlayerPlaybookPage({
  params,
}: {
  params: Promise<{ shareToken: string; playbookId: string }>;
}) {
  const { shareToken, playbookId } = await params;

  const player = await db.player.findUnique({
    where: { shareToken },
    select: { id: true, teamId: true },
  });
  if (!player) notFound();

  // Only visible if this playbook is actually shared with this player.
  const share = await db.playbookShare.findUnique({
    where: { playbookId_playerId: { playbookId, playerId: player.id } },
    include: {
      playbook: {
        include: { plays: { orderBy: { order: "asc" } } },
      },
    },
  });
  if (!share) notFound();

  // Team roster for rendering marker names/numbers — never expose shareTokens.
  const teammates = await db.player.findMany({
    where: { teamId: player.teamId },
    select: { id: true, name: true, jerseyNumber: true, position: true },
  });

  const { playbook } = share;

  return (
    <div className="space-y-8">
      <div>
        <Link href={`/p/${shareToken}`} className="text-sm text-slate-500 hover:text-slate-800">
          ← Your playbooks
        </Link>
        <h1 className="text-2xl font-bold">{playbook.name}</h1>
        {playbook.description && <p className="mt-1 text-slate-600">{playbook.description}</p>}
      </div>

      {playbook.plays.length === 0 ? (
        <p className="text-sm text-slate-500">No plays in this playbook yet.</p>
      ) : (
        playbook.plays.map((play, i) => (
          <section key={play.id} className="space-y-3">
            <div>
              <h2 className="text-lg font-bold">
                <span className="mr-2 font-mono text-sm text-slate-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {play.name}
              </h2>
              {play.notes && <p className="text-sm text-slate-600">{play.notes}</p>}
            </div>
            <ReadOnlyDiagramLoader
              diagram={parseDiagram(play.diagramData)}
              players={teammates}
            />
          </section>
        ))
      )}
    </div>
  );
}
