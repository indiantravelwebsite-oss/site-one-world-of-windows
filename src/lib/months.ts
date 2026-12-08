/**
 * Reads a destination's best_time text ("Feb to Apr, Sep to Nov", "Dec–Apr",
 * "Dec to Mar (skiing), Jun to Sep (hiking)") into month ranges. Text it cannot read
 * ("Varies by region …") gives no ranges, and the original text is always shown beside the strip.
 */
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const NAMES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const monthIndex = (word: string) => NAMES.indexOf(word.slice(0, 3).toLowerCase());

export type Season = { months: number[]; label: string | null };

export function seasons(text: string | null | undefined): Season[] {
  if (!text) return [];
  const out: Season[] = [];
  for (const part of text.split(',')) {
    const m = part.match(/([A-Za-z]{3,9})\s*(?:to|–|—|-)\s*([A-Za-z]{3,9})\s*(?:\(([^)]+)\))?/);
    if (!m) continue;
    const a = monthIndex(m[1]), b = monthIndex(m[2]);
    if (a < 0 || b < 0) continue;
    const months: number[] = [];
    for (let i = a; ; i = (i + 1) % 12) { months.push(i); if (i === b || months.length > 12) break; }
    out.push({ months, label: m[3]?.trim() ?? null });
  }
  return out;
}

/** The months (0–11) named by any season. */
export function goodMonths(text: string | null | undefined): Set<number> {
  return new Set(seasons(text).flatMap((s) => s.months));
}
