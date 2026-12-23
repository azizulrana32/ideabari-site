// ISO 8601 weeks: Monday first, week 1 holds the year's first Thursday. All dates are UTC midnights.
const DAY = 864e5;
const dow = (d: Date) => (d.getUTCDay() + 6) % 7; // Monday = 0
export function isoWeek(d: Date): [year: number, week: number] {
  const thu = new Date(+d + (3 - dow(d)) * DAY), y = thu.getUTCFullYear();
  return [y, Math.floor((+thu - Date.UTC(y, 0, 1)) / DAY / 7) + 1];
}
export const weekStart = (y: number, w: number) => { const j4 = new Date(Date.UTC(y, 0, 4)); return new Date(+j4 + (-dow(j4) + (w - 1) * 7) * DAY); };
export const weeksIn = (y: number) => isoWeek(new Date(Date.UTC(y, 11, 28)))[1];
