/**
 * Generates a compact unique identifier with an optional domain prefix.
 */
export function createId(prefix = 'x47'): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
