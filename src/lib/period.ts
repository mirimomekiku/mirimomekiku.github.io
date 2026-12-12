const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

const parse = (s: string) => {
  const [m, y] = s.trim().toLowerCase().split(/\s+/);
  return /current/.test(m) ? new Date() : new Date(Number(y), MONTHS.indexOf(m), 1);
};

/** "Title (Org)" -> { title, org }. */
export function splitRole(position: string) {
  const m = position.match(/^(.*?)\s*\((.*)\)$/);
  return m ? { title: m[1], org: m[2] } : { title: position, org: "" };
}

export const isCurrent = (period: string) => /current/i.test(period);

/** Whole months covered by a period like "March 2023 - May 2023" or "February 2023". */
export function monthsIn(period: string) {
  const [a, b] = period.split(/\s+-\s+/);
  const start = parse(a);
  const end = b ? parse(b) : start;
  return Math.max(1, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + (b ? 0 : 1));
}

export const duration = (n: number) =>
  n >= 12 ? `${Math.floor(n / 12)} yr${n % 12 ? ` ${n % 12} mo` : ""}` : `${n} mo`;

export const startYear = (period: string) => parse(period.split(/\s+-\s+/)[0]).getFullYear();
export const startLabel = (period: string) =>
  parse(period.split(/\s+-\s+/)[0]).toLocaleString("en", { month: "long", year: "numeric" });
