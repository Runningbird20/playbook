import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionCoachId } from "@/lib/auth/session";
import { PlaybookList } from "@/components/playbook/PlaybookList";

export default async function PlaybooksPage({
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
      playbooks: {
        orderBy: { createdAt: "asc" },
        include: { _count: { select: { plays: true, shares: true } } },
      },
    },
  });
  if (!team) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/dashboard/teams/${team.id}`}
          className="text-sm text-slate-500 hover:text-slate-800"
        >
          ← {team.name}
        </Link>
        <h1 className="text-2xl font-bold">Playbooks</h1>
      </div>
      <PlaybookList
        teamId={team.id}
        playbooks={team.playbooks.map((pb) => ({
          id: pb.id,
          name: pb.name,
          description: pb.description,
          playCount: pb._count.plays,
          shareCount: pb._count.shares,
        }))}
      />
    </div>
  );
}
