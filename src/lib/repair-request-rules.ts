/** Exact photo-path comparison used to recognize a retried public submission. */
export function areRepairRequestPhotoPathsEqual(existing: unknown, incoming: readonly string[]): boolean {
  return Array.isArray(existing)
    && existing.length === incoming.length
    && existing.every((path, index) => typeof path === "string" && path === incoming[index]);
}
