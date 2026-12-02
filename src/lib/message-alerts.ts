export const ALERT_COOLDOWN_MS = 60 * 60 * 1000;
export const ACTIVE_WINDOW_MS = 2 * 60 * 1000;

export type AlertDecision =
  | { send: true }
  | { send: false; reason: "sender" | "opted_out" | "active" | "throttled" };

export function shouldSendMessageAlert(input: {
  senderId: string;
  recipientId: string;
  /** null when the recipient has no consent row yet: alerts default to on. */
  notificationsMessages: boolean | null;
  lastActiveAt: Date | null;
  lastSentAt: Date | null;
  now: Date;
}): AlertDecision {
  const now = input.now.getTime();
  if (input.senderId === input.recipientId) return { send: false, reason: "sender" };
  if (input.notificationsMessages === false) return { send: false, reason: "opted_out" };
  if (input.lastActiveAt && now - input.lastActiveAt.getTime() < ACTIVE_WINDOW_MS) {
    return { send: false, reason: "active" };
  }
  if (input.lastSentAt && now - input.lastSentAt.getTime() < ALERT_COOLDOWN_MS) {
    return { send: false, reason: "throttled" };
  }
  return { send: true };
}

/** One idempotency key per conversation, recipient and hour window. */
export function alertIdempotencyKey(conversationId: string, recipientId: string, now: Date) {
  return `message-alert-${conversationId}-${recipientId}-${Math.floor(now.getTime() / ALERT_COOLDOWN_MS)}`;
}
