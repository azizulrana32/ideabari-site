// IBAN length per country, then the ISO 7064 mod-97 check
export const LEN: Record<string, number> = { AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29, BY: 28, CH: 21, CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, EG: 29, ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28, HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28, LC: 32, LI: 21, LT: 20, LU: 20, LV: 21, LY: 25, MC: 27, MD: 24, ME: 22, MK: 19, MR: 27, MT: 31, MU: 30, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22, SA: 24, SC: 31, SD: 18, SE: 24, SI: 19, SK: 24, SM: 27, ST: 25, SV: 28, TL: 23, TN: 24, TR: 26, UA: 29, VA: 22, VG: 24, XK: 20, BI: 27, DJ: 27, FK: 18, HN: 28, MN: 20, NI: 28, OM: 23, SO: 23, YE: 30 };
export const clean = (s: string) => s.toUpperCase().replace(/^\s*IBAN[\s:]*/, '').replace(/[\s.\- ]/g, '');
const mod97 = (s: string) => { let r = 0; for (const c of s.slice(4) + s.slice(0, 4)) for (const d of /\d/.test(c) ? c : String(c.charCodeAt(0) - 55)) r = (r * 10 + +d) % 97; return r; };
export type Result = { ok: boolean; why?: 'empty' | 'chars' | 'country' | 'length' | 'check'; cc: string; want?: number; got: number };
export function checkIban(raw: string): Result {
  const s = clean(raw), cc = s.slice(0, 2), got = s.length, want = LEN[cc];
  if (!s) return { ok: false, why: 'empty', cc, got };
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) return { ok: false, why: 'chars', cc, got };
  if (!want) return { ok: false, why: 'country', cc, got };
  if (got !== want) return { ok: false, why: 'length', cc, want, got };
  return mod97(s) === 1 ? { ok: true, cc, want, got } : { ok: false, why: 'check', cc, want, got };
}
