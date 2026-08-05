const UNITS = ["B", "KB", "MB", "GB"] as const;

export function formatBytes(bytes: number) {
  if (bytes <= 0) return "0 B";
  const exponent = Math.min(
    UNITS.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const value = bytes / 1024 ** exponent;
  return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${UNITS[exponent]}`;
}

const compact = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 1234 → "1.2K". Item counts routinely run into six figures. */
export function formatCount(value: number) {
  return value < 1000 ? String(value) : compact.format(value);
}

/** Total number of items across a model → item-id map. */
export function countItems(map: Record<string, Set<number>>) {
  let total = 0;
  for (const ids of Object.values(map)) total += ids.size;
  return total;
}
