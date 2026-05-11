import { getDb } from "../db";
import type { TransferRecord } from "../../../shared/api";

interface TransferRow {
  id: number;
  playerId: number;
  fromTeamId: number | null;
  toTeamId: number;
  transferFee: number;
  salary: number;
  status: "PENDING" | "COMPLETED";
  createdDay: number;
}

export function createTransferRecord(input: Omit<TransferRecord, "id">): number {
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO transfers (playerId, fromTeamId, toTeamId, transferFee, salary, status, createdDay)
      VALUES (@playerId, @fromTeamId, @toTeamId, @transferFee, @salary, @status, @createdDay)
    `
    )
    .run(input);

  return Number(result.lastInsertRowid);
}

export function getTransferById(transferId: number): TransferRecord | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, playerId, fromTeamId, toTeamId, transferFee, salary, status, createdDay
      FROM transfers
      WHERE id = ?
    `
    )
    .get(transferId) as TransferRow | undefined;

  return row ?? null;
}
