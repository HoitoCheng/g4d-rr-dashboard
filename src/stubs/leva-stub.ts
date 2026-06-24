/**
 * Production stub for "leva".
 * Replaces useControls with a no-op that returns schema default values.
 * This eliminates ~200 kB from the production bundle.
 */
type LevaSchema = Record<string, { value: unknown; label?: string; min?: number; max?: number; transient?: boolean; onChange?: (v: unknown, ctx: { initial: boolean }, api: unknown) => void }>;

export function useControls<T extends LevaSchema>(
  schemaOrFolder: T | string,
  schema?: T
): { [K in keyof T]: T[K]["value"] } {
  const s = (typeof schemaOrFolder === "string" ? schema : schemaOrFolder) as T;
  return Object.fromEntries(
    Object.entries(s).map(([key, val]) => [key, val.value])
  ) as { [K in keyof T]: T[K]["value"] };
}
