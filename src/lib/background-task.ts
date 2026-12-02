/** Retain work for the hosting request lifetime without delaying its response. */
export function runBackground(work: Promise<unknown>, request: { waitUntil?: (work: Promise<unknown>) => void }) {
  const guarded = work.catch((error) => console.error("[background-task] failed", error));
  request.waitUntil?.(guarded);
}