import type { InboxMessageType } from "../../shared/api";
import { addInboxMessage, getInboxMessages, markInboxAsRead } from "../database/repositories/inboxRepository";

export function createInboxMessage(input: {
  title: string;
  message: string;
  type: InboxMessageType;
  createdDay: number;
}) {
  addInboxMessage(input);
}

export function loadInboxMessages() {
  return getInboxMessages();
}

export function setInboxRead(messageId: number) {
  markInboxAsRead(messageId);
}
