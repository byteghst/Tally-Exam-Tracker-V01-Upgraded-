/**
 * Null-safe comparators. ALWAYS use these helpers when sorting; never call
 * `localeCompare` (or subtract possibly-missing numbers) directly in a
 * comparator. A row that is briefly incomplete (an offline copy, a partial
 * realtime payload, an old saved snapshot) must never be able to crash the app.
 */

/** Text compare; undefined and null count as an empty string. */
export function compareText(a?: string | null, b?: string | null): number {
  return (a ?? '').localeCompare(b ?? '');
}

/** Number compare; undefined, null and NaN count as 0. */
export function compareNumber(a?: number | null, b?: number | null): number {
  const x = typeof a === 'number' && !Number.isNaN(a) ? a : 0;
  const y = typeof b === 'number' && !Number.isNaN(b) ? b : 0;
  return x - y;
}

/** Date compare for ISO strings (yyyy-mm-dd), Date objects or timestamps; missing values count as earliest. */
export function compareDate(a?: string | number | Date | null, b?: string | number | Date | null): number {
  const toKey = (v: string | number | Date | null | undefined): number => {
    if (v === undefined || v === null || v === '') return Number.NEGATIVE_INFINITY;
    const t = v instanceof Date ? v.getTime() : typeof v === 'number' ? v : Date.parse(v);
    return Number.isNaN(t) ? Number.NEGATIVE_INFINITY : t;
  };
  const x = toKey(a);
  const y = toKey(b);
  if (x === y) return 0;
  return x < y ? -1 : 1;
}
