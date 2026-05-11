import type { SignPlayerResponse, TransferMarketResponse } from "../../shared/api";
import { USER_TEAM_ID } from "../../shared/constants";
import { getDb } from "../database/db";
import { getGameState } from "../database/repositories/gameStateRepository";
import { getPlayerById, getUnsignedPlayers } from "../database/repositories/playerRepository";
import { getTeamById } from "../database/repositories/teamRepository";
import { createTransferRecord, getTransferById } from "../database/repositories/transferRepository";
import { createInboxMessage } from "../inbox/inboxService";

export function getTransferMarket(): TransferMarketResponse {
  return { players: getUnsignedPlayers() };
}

export function signPlayer(playerId: number): SignPlayerResponse {
  const db = getDb();
  const player = getPlayerById(playerId);
  if (!player) throw new Error("Player not found.");
  if (player.teamId !== null) {
    throw new Error("Player is already signed by a team.");
  }

  const userTeam = getTeamById(USER_TEAM_ID);
  if (!userTeam) throw new Error("User team not found.");

  const transferFee = Math.round(player.potential * 750);
  const totalCost = transferFee + player.salary;
  if (userTeam.budget < totalCost) {
    throw new Error("Insufficient team budget.");
  }

  const createdDay = getGameState().currentDay;
  const nextBudget = userTeam.budget - totalCost;

  const transferId = db.transaction(() => {
    db.prepare("UPDATE teams SET budget = ? WHERE id = ?").run(nextBudget, userTeam.id);
    db.prepare("UPDATE players SET teamId = ? WHERE id = ?").run(userTeam.id, player.id);
    return createTransferRecord({
      playerId: player.id,
      fromTeamId: null,
      toTeamId: userTeam.id,
      transferFee,
      salary: player.salary,
      status: "COMPLETED",
      createdDay
    });
  })();

  const transfer = getTransferById(transferId);
  if (!transfer) {
    throw new Error("Failed to persist transfer.");
  }

  createInboxMessage({
    title: "Player Signed",
    message: `${player.name} joined ${userTeam.name} for ${transferFee.toLocaleString()} with salary ${player.salary.toLocaleString()}.`,
    type: "TRANSFER",
    createdDay
  });

  return {
    success: true,
    transfer,
    teamBudgetAfter: nextBudget,
    message: "Player signed successfully."
  };
}
