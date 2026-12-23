// Whole numbers in words: Bangla and English (lakh/crore), and English with million/billion.
export const B99 = 'শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বায়ান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই'.split(' ');
const E1 = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ');
const E10 = ',,Twenty,Thirty,Forty,Fifty,Sixty,Seventy,Eighty,Ninety'.split(',');
export const e99 = (n: number) => (n < 20 ? E1[n] : E10[Math.floor(n / 10)] + (n % 10 ? '-' + E1[n % 10] : ''));
const south = (n: number, w99: (n: number) => string, U: string[]): string => {
  if (n === 0) return w99(0);
  const parts: string[] = [];
  const cr = Math.floor(n / 1e7); n %= 1e7; if (cr) parts.push(south(cr, w99, U) + ' ' + U[0]);
  const l = Math.floor(n / 1e5); n %= 1e5; if (l) parts.push(w99(l) + ' ' + U[1]);
  const h = Math.floor(n / 1e3); n %= 1e3; if (h) parts.push(w99(h) + ' ' + U[2]);
  const s = Math.floor(n / 100); n %= 100; if (s) parts.push(w99(s) + ' ' + U[3]);
  if (n) parts.push(w99(n));
  return parts.join(' ');
};
export const inBangla = (n: number) => south(n, (k) => B99[k], ['কোটি', 'লক্ষ', 'হাজার', 'শত']);
export const inLakh = (n: number) => south(n, e99, ['Crore', 'Lakh', 'Thousand', 'Hundred']);
export const inMillion = (n: number) => {
  const S = ['', 'Thousand', 'Million', 'Billion', 'Trillion'], out: string[] = []; if (!n) return 'Zero';
  for (let i = 0; n > 0; i++, n = Math.floor(n / 1000)) { const c = n % 1000; if (c) out.unshift((c >= 100 ? E1[Math.floor(c / 100)] + ' Hundred' + (c % 100 ? ' ' : '') : '') + (c % 100 ? e99(c % 100) : '') + (S[i] ? ' ' + S[i] : '')); }
  return out.join(' ');
};
const BN = '০১২৩৪৫৬৭৮৯';
export const bnDigits = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);
export const plainDigits = (s: string) => s.replace(/[০-৯]/g, (c) => String(BN.indexOf(c))).replace(/[,\s]/g, '');
