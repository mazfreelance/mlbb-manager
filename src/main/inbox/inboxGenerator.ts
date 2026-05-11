import type { InboxMessageType, Team } from "../../shared/api";

interface InboxTemplateInput {
  homeTeam: Team;
  awayTeam: Team;
  winnerTeam: Team;
  durationMinutes: number;
}

export function buildWeeklyInboxMessages(input: InboxTemplateInput): Array<{
  title: string;
  message: string;
  type: InboxMessageType;
}> {
  return [
    {
      title: "Match Report",
      message: `${input.homeTeam.name} vs ${input.awayTeam.name} finished with ${input.winnerTeam.name} winning in ${input.durationMinutes} minutes.`,
      type: "MATCH"
    },
    {
      title: "Locker Room Mood",
      message: "Player morale shifted after this week's games. Keep training intensity balanced.",
      type: "PLAYER"
    },
    {
      title: "Sponsor Watch",
      message: "A regional sponsor is monitoring your season momentum.",
      type: "FINANCE"
    },
    {
      title: "Transfer Rumour",
      message: "Several free agents are attracting offers after recent performances.",
      type: "TRANSFER"
    }
  ];
}
