import { test } from "node:test";
import assert from "node:assert/strict";
import { runBackground } from "./background-task";

test("returns immediately while slow email is retained by waitUntil", async () => {
  let complete: () => void = () => {};
  let finished = false;
  let retained: Promise<unknown> | undefined;
  const email = new Promise<void>(resolve => { complete = resolve; }).then(() => { finished = true; });
  assert.equal(runBackground(email, { waitUntil: work => { retained = work; } }), undefined);
  assert.equal(finished, false);
  assert.ok(retained);
  complete();
  await retained;
  assert.equal(finished, true);
});