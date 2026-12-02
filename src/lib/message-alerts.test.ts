import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldSendMessageAlert } from "./message-alerts";

const now = new Date("2026-12-02T15:00:00Z");
const base = { senderId: "a", recipientId: "b", notificationsMessages: true, lastActiveAt: null, lastSentAt: null, now };
const ago = (ms: number) => new Date(now.getTime() - ms);

test("sends by default, including users with no saved preference", () => {
  assert.deepEqual(shouldSendMessageAlert(base), { send: true });
  assert.deepEqual(shouldSendMessageAlert({ ...base, notificationsMessages: null }), { send: true });
});
test("never emails the sender", () => {
  assert.equal(shouldSendMessageAlert({ ...base, recipientId: "a" }).send, false);
});
test("respects the Settings toggle", () => {
  assert.deepEqual(shouldSendMessageAlert({ ...base, notificationsMessages: false }), { send: false, reason: "opted_out" });
});
test("skips when recipient was active in Messages in the last 2 minutes", () => {
  assert.deepEqual(shouldSendMessageAlert({ ...base, lastActiveAt: ago(90_000) }), { send: false, reason: "active" });
  assert.equal(shouldSendMessageAlert({ ...base, lastActiveAt: ago(121_000) }).send, true);
});
test("max one email per conversation per recipient per hour", () => {
  assert.deepEqual(shouldSendMessageAlert({ ...base, lastSentAt: ago(59 * 60_000) }), { send: false, reason: "throttled" });
  assert.equal(shouldSendMessageAlert({ ...base, lastSentAt: ago(61 * 60_000) }).send, true);
});
