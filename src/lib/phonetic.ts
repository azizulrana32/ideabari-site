// Roman letters to Bangla. Sound rules first, then a word list picks the usual spelling.
const H = '\u09cd', NUK: Record<string, string> = { R: 'ড়', Rh: 'ঢ়', Y: 'য়' };
const CON: Record<string, string> = {
  kkh: 'ক্ষ', ksh: 'ক্ষ', kSh: 'ক্ষ', gg: 'জ্ঞ', kh: 'খ', gh: 'ঘ', Ng: 'ঙ', NG: 'ঞ', ch: 'ছ', jh: 'ঝ', Th: 'ঠ', Dh: 'ঢ', th: 'থ', dh: 'ধ', ph: 'ফ', bh: 'ভ', sh: 'শ', Sh: 'ষ', ...NUK,
  k: 'ক', g: 'গ', c: 'চ', j: 'জ', J: 'জ', T: 'ট', D: 'ড', N: 'ণ', t: 'ত', d: 'দ', n: 'ন', p: 'প', f: 'ফ', b: 'ব', v: 'ভ', m: 'ম', z: 'য', r: 'র', l: 'ল', S: 'শ', s: 'স', h: 'হ', x: 'ক্স', q: 'ক',
};
const VOW: Record<string, [string, string]> = { rri: ['ঋ', 'ৃ'], OI: ['ঐ', 'ৈ'], OU: ['ঔ', 'ৌ'], oo: ['উ', 'ু'], ee: ['ঈ', 'ী'], a: ['আ', 'া'], i: ['ই', 'ি'], I: ['ঈ', 'ী'], u: ['উ', 'ু'], U: ['ঊ', 'ূ'], e: ['এ', 'ে'], O: ['ও', 'ো'] };
// Consonant pairs that really occur joined in Bangla. Everything else stays side by side: "korbo" is করব, not কর্ব.
const JOIN = new Set('কক কট কত কল কস গধ গন গম গল ঙক ঙখ ঙগ ঙঘ চচ চছ জজ জঝ ঞচ ঞছ ঞজ ঞঝ টট ডড ণট ণঠ ণড ণঢ ণণ ণম তত তথ তন তম দদ দধ দভ দম দগ দঘ ধন ধম নত নথ নদ নধ নন নম নস নট নঠ নড পট পত পন পপ পল পস ফট ফল বজ বদ বধ বব বল ভল মন মপ মফ মব মভ মম মল লক লগ লট লড লপ লফ লম লল শচ শছ শন শম শল ষক ষট ষঠ ষণ ষপ ষফ ষম সক সখ সট সত সথ সন সপ সফ সম সল হণ হন হম হল'.split(' '));
const NO_R = 'রলনণয'; const keys = [...Object.keys(CON), ...Object.keys(VOW), 'ng', 'rr'].sort((a, b) => b.length - a.length);

export function roman(word: string): string {
  // Capital letters without a meaning of their own are read as small ones
  const w = word.replace(/[ABCEFGHKLMPQVXW]/g, (c, i, s) => (c === 'G' && s[i - 1] === 'N' ? c : c.toLowerCase())); let out = '', prev = '', state: 'c' | 'v' | '' = '';
  for (let i = 0; i < w.length; ) {
    const rest = w.slice(i);
    if (rest.startsWith(',,')) { out += H + '\u200c'; prev = ''; state = ''; i += 2; continue; }
    if (rest.startsWith('t``')) { out += 'ৎ'; prev = ''; state = 'v'; i += 3; continue; }
    if (rest[0] === '`') { prev = ''; state = ''; i++; continue; }
    if (rest[0] === '^') { out += 'ঁ'; i++; continue; }
    if (rest[0] === ':') { out += 'ঃ'; prev = ''; state = 'v'; i++; continue; }
    if (rest[0] === 'o' && !rest.startsWith('oo')) { if (state !== 'c') out += state === 'v' ? 'ও' : 'অ'; prev = ''; state = 'v'; i++; continue; }
    if (/^[yZ]/.test(rest)) { if (state === 'c' && prev) { out += (prev === 'র' ? '\u200d' : '') + H + 'য'; prev = 'য'; } else { out += state || rest[0] === 'Z' ? 'য়' : 'ইয়'; prev = ''; state = 'c'; } i++; continue; }
    if (rest[0] === 'w') { if (state === 'c' && prev) out += H + 'ব'; else out += 'ওয়'; prev = ''; state = 'c'; i++; continue; }
    const k = keys.find((x) => rest.startsWith(x)); if (!k) { out += rest[0]; prev = ''; state = ''; i++; continue; }
    if (k === 'rr') { const n = w[i + 2]; if (n === 'y' || n === 'Z') { out += 'র'; prev = 'র'; state = 'c'; i += 2; continue; } if (n && !/[aeiouAIUOE]/.test(n)) { out += 'র' + H; prev = ''; state = ''; } else { out += 'রর'; prev = 'র'; state = 'c'; } i += 2; continue; }
    if (k === 'ng') { const n = rest.slice(2); if (/^[aeiuIUO]/.test(n)) { out += 'ঙ'; prev = 'ঙ'; state = 'c'; } else if (/^(k|g)/.test(n)) { out += 'ঙ'; prev = 'ঙ'; state = 'c'; } else { out += 'ং'; prev = ''; state = 'v'; } i += 2; continue; }
    if (VOW[k]) { out += VOW[k][state === 'c' ? 1 : 0]; prev = ''; state = 'v'; i += k.length; continue; }
    let c = CON[k]; const first = c[0], nuk = !!NUK[k];
    if (state === 'c' && prev && !nuk) {
      if (prev === 'ন' && 'চছজঝ'.includes(first)) { out = out.slice(0, -1) + 'ঞ'; prev = 'ঞ'; } else if (prev === 'ন' && 'কখগঘ'.includes(first)) { out = out.slice(0, -1) + 'ঙ'; prev = 'ঙ'; }
      if (JOIN.has(prev + first) || (first === 'র' && !NO_R.includes(prev))) out += H;
    }
    out += c; prev = nuk ? '' : c.at(-1)!; state = 'c'; i += k.length;
  }
  return out.normalize('NFC');
}

const SAME = Object.fromEntries('ঈই ঊউ ীি ূু ৈই ৌউ ঐঅ ঔঅ ণন ঞন ষস শস যজ টত ঠথ ডদ ঢধ ছচ ৎত ংঙ'.split(' ').map((p) => [p[0], p[1]])); SAME['\u09cb'] = '';
// Words that sound alike get the same key: long and short vowels, শ ষ স, ন ণ, ত ট and so on are one
export const sound = (b: string) => b.normalize('NFC').replace(/[ঁঃ\u200c\u200d]/g, '').replace(/ড়|ঢ়/g, 'র').replace(/য়া/g, 'আ').replace(/য়ে/g, 'এ').replace(/য়ি|য়ী/g, 'ই').replace(/য়ো/g, 'ও').replace(/য়ু/g, 'উ').replace(/য়/g, 'y')
  .replace(/ক্ষ/g, 'খ').replace(/জ্ঞ/g, 'গ').replace(/্য/g, '').replace(/([^মবরল])্ব/g, '$1').replace(/্/g, '').replace(/ঋ|ৃ/g, 'রি')
  .replace(/[\u0980-\u09ff]/g, (c) => SAME[c] ?? c)
  .replace(/ঙগ/g, 'ঙ').replace(/^ও/, 'অ').replace(/(.)\1+/g, '$1');

export type Dict = Map<string, [string, number][]>;
export function makeDict(text: string): Dict {
  const d: Dict = new Map(), all = new Map<string, number>();
  for (const l of text.split('\n')) { const [n, ws] = l.split('\t'); for (const w of (ws || '').split(' ')) if (w) { const k = w.normalize('NFC'); all.set(k, Math.max(all.get(k) || 0, +n)); } }
  for (const [w, n] of all) { const k = sound(w), e = d.get(k); if (e) e.push([w, n]); else d.set(k, [[w, n]]); }
  for (const e of d.values()) e.sort((a, b) => b[1] - a[1]); return d;
}
const SUF = 'গুলোকে গুলোর গুলোতে গুলো গুলি দেরকে দের টাকে টার টাতে টা টির টিকে টিতে টি রা কে তে ের েরা ে েই র ই ও'.split(' ').map((s) => s.normalize('NFC'));

/** Best guesses for one roman word, the first one is what gets typed */
export function guess(word: string, dict: Dict | null): string[] {
  const rule = roman(word), out: string[] = []; if (!dict) return [rule];
  const k = sound(rule), hit = dict.get(k) || [], own = hit.find((h) => h[0] === rule), exact = /[a-z`].*[A-Z]/.test(word) && !/^[A-Z]+$/.test(word);
  if (exact || (own && own[1] * 15 >= hit[0][1])) out.push(rule);
  out.push(...hit.map((h) => h[0]));
  if (!hit.length) for (const s of SUF) { const q = sound('ক' + s).slice(1); if (q && k.length > q.length + 1 && k.endsWith(q)) { const st = dict.get(k.slice(0, -q.length)); if (st) for (const [w] of st.slice(0, 2)) if (!(/^\u09c7/.test(s) && /[\u09be-\u09cc]$/.test(w))) out.push(w + s); } }
  out.push(rule); return [...new Set(out)].slice(0, 6);
}
export const digits = (t: string) => t.replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c]);
