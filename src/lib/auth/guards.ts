import { db } from "@/lib/db";
import { getSessionCoachId } from "@/lib/auth/session";

/** Thrown by guards; API routes translate it into a JSON response. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Returns the logged-in coach id or throws 401. */
export async function requireCoach(): Promise<string> {
  const coachId = await getSessionCoachId();
  if (!coachId) throw new HttpError(401, "Not logged in");
  return coachId;
}

/** Returns the team if it belongs to the coach, otherwise throws 404. */
export async function requireOwnedTeam(teamId: string, coachId: string) {
  const team = await db.team.findFirst({ where: { id: teamId, coachId } });
  if (!team) throw new HttpError(404, "Team not found");
  return team;
}

/** Returns the player if their team belongs to the coach, otherwise throws 404. */
export async function requireOwnedPlayer(playerId: string, coachId: string) {
  const player = await db.player.findFirst({
    where: { id: playerId, team: { coachId } },
  });
  if (!player) throw new HttpError(404, "Player not found");
  return player;
}

/** Returns the playbook if its team belongs to the coach, otherwise throws 404. */
export async function requireOwnedPlaybook(playbookId: string, coachId: string) {
  const playbook = await db.playbook.findFirst({
    where: { id: playbookId, team: { coachId } },
  });
  if (!playbook) throw new HttpError(404, "Playbook not found");
  return playbook;
}

/** Returns the play if its playbook's team belongs to the coach, otherwise throws 404. */
export async function requireOwnedPlay(playId: string, coachId: string) {
  const play = await db.play.findFirst({
    where: { id: playId, playbook: { team: { coachId } } },
  });
  if (!play) throw new HttpError(404, "Play not found");
  return play;
}
