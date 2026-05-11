import type { MatchEvent, MatchEventType, Team } from "../../shared/api";

const eventTemplates: Record<MatchEventType, string[]> = {
  KILL: ["{team} Gold laner gets a solo kill", "{team} secures a pickoff in mid lane"],
  TURTLE: ["{team} wins the first Turtle fight", "{team} secures Turtle control"],
  LORD: ["{team} takes Lord and opens the map", "{team} secures Lord after a tense contest"],
  TEAMFIGHT: ["{team} wins a decisive teamfight", "{team} executes a clean 5v5 combo"],
  TOWER: ["{team} destroys the outer turret", "{team} cracks the high-ground turret"],
  COMEBACK: ["{team} turns the game with a comeback fight", "{team} regains control with a clutch rotation"],
  VICTORY: ["{team} destroys the base and closes the game", "{team} ends the match with a final push"]
};

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)];
}

function createEvent(
  matchId: number,
  minute: number,
  eventType: MatchEventType,
  team: Team | null
): Omit<MatchEvent, "id"> {
  const templates = eventTemplates[eventType];
  const description = randomChoice(templates).replace("{team}", team?.name ?? "Neutral");

  return {
    matchId,
    minute: Number(minute.toFixed(2)),
    eventType,
    description,
    teamId: team?.id ?? null
  };
}

export function generateMatchTimeline(input: {
  matchId: number;
  homeTeam: Team;
  awayTeam: Team;
  winnerTeamId: number;
  durationMinutes: number;
}): Omit<MatchEvent, "id">[] {
  const totalEvents = randomInt(8, 15);
  const keyTypes: MatchEventType[] = ["TURTLE", "TEAMFIGHT", "LORD", "TOWER", "KILL", "COMEBACK"];
  const events: Omit<MatchEvent, "id">[] = [];

  for (let i = 0; i < totalEvents - 1; i += 1) {
    const minute = Math.max(1, randomInt(2, Math.max(3, input.durationMinutes - 2)));
    const eventType = randomChoice(keyTypes);
    const team =
      Math.random() < 0.5
        ? input.homeTeam
        : input.awayTeam;

    events.push(createEvent(input.matchId, minute, eventType, team));
  }

  const winner =
    input.winnerTeamId === input.homeTeam.id ? input.homeTeam : input.awayTeam;
  events.push(
    createEvent(input.matchId, input.durationMinutes, "VICTORY", winner)
  );

  events.sort((a, b) => a.minute - b.minute);
  return events;
}
