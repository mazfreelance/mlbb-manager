import { getDb } from "../db";
import type { InboxMessage, InboxMessageType } from "../../../shared/api";

interface InboxMessageRow {
  id: number;
  title: string;
  message: string;
  type: InboxMessageType;
  isRead: number;
  createdDay: number;
}

export function addInboxMessage(input: {
  title: string;
  message: string;
  type: InboxMessageType;
  createdDay: number;
}) {
  const db = getDb();
  db.prepare(
    `
    INSERT INTO inbox_messages (title, message, type, isRead, createdDay)
    VALUES (@title, @message, @type, 0, @createdDay)
  `
  ).run(input);
}

export function getInboxMessages(limit = 100): InboxMessage[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT id, title, message, type, isRead, createdDay
      FROM inbox_messages
      ORDER BY id DESC
      LIMIT ?
    `
    )
    .all(limit) as InboxMessageRow[];

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    message: row.message,
    type: row.type,
    isRead: row.isRead === 1,
    createdDay: row.createdDay
  }));
}

export function markInboxAsRead(messageId: number) {
  const db = getDb();
  db.prepare("UPDATE inbox_messages SET isRead = 1 WHERE id = ?").run(messageId);
}
