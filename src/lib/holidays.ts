// Nationwide public holidays with fixed rules. Regional days are not included.
const E = (y: number) => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1); };
// numbers are days from Easter Sunday, "MM-DD" is a fixed date, "MM-DD>year" counts from that year on
const R: Record<string, (number | string)[]> = {
  AT: ['01-01', '01-06', 1, '05-01', 39, 50, 60, '08-15', '10-26', '11-01', '12-08', '12-25', '12-26'], BE: ['01-01', 1, '05-01', 39, 50, '07-21', '08-15', '11-01', '11-11', '12-25'],
  FR: ['01-01', 1, '05-01', '05-08', 39, 50, '07-14', '08-15', '11-01', '11-11', '12-25'], DE: ['01-01', -2, 1, '05-01', 39, 50, '10-03', '12-25', '12-26'],
  IT: ['01-01', '01-06', 0, 1, '04-25', '05-01', '06-02', '08-15', '10-04>2026', '11-01', '12-08', '12-25', '12-26'], NL: ['01-01', 0, 1, 'king', 39, 49, 50, '12-25', '12-26'],
  PL: ['01-01', '01-06', 0, 1, '05-01', '05-03', 49, 60, '08-15', '11-01', '11-11', '12-24>2025', '12-25', '12-26'], PT: ['01-01', -2, 0, '04-25', '05-01', 60, '06-10', '08-15', '10-05', '11-01', '12-01', '12-08', '12-25'],
};
export const holidays = (c: string, y: number): number[] => (R[c] || []).flatMap((r) => {
  if (typeof r === 'number') return [E(y) + r * 864e5];
  if (r === 'king') { const d = Date.UTC(y, 3, 27); return [new Date(d).getUTCDay() ? d : d - 864e5]; }
  const [md, from] = r.split('>'); return from && y < +from ? [] : [Date.parse(`${y}-${md}T00:00:00Z`)];
});
