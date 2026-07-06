import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Card, EmptyState } from "@/components/ui";

export default async function PlayerHomePage({
  params,
}: {
  params: Promise<{ shareToken: string }>;
}) {
  const { shareToken } = await params;

  const player = await db.player.findUnique({
    where: { shareToken },
    include: {
      team: { select: { name: true } },
      shares: {
        include: {
          playbook: {
            select: {
              id: true,
              name: true,
              description: true,
              _count: { select: { plays: true } },
            },
          },
        },
        orderBy: { sharedAt: "desc" },
      },
    },
  });
  if (!player) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">{player.team.name}</p>
        <h1 className="text-2xl font-bold">
          {player.jerseyNumber != null && (
            <span className="text-slate-400">#{player.jerseyNumber} </span>
          )}
          {player.name}
          <span className="ml-2 rounded-full bg-emerald-100 px-2.5 py-0.5 align-middle text-xs font-semibold text-emerald-800">
            {player.position}
          </span>
        </h1>
      </div>

      <h2 className="text-lg font-bold">Your playbooks</h2>
      {player.shares.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          hint="When your coach shares a playbook with you, it will show up on this page."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {player.shares.map(({ playbook }) => (
            <Link key={playbook.id} href={`/p/${shareToken}/playbooks/${playbook.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <h3 className="font-bold text-slate-900">{playbook.name}</h3>
                {playbook.description && (
                  <p className="mt-1 text-sm text-slate-600">{playbook.description}</p>
                )}
                <p className="mt-2 text-sm text-slate-500">
                  {playbook._count.plays} play{playbook._count.plays === 1 ? "" : "s"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
