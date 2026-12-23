// Barcodes as a row of modules: "1" is a bar, "0" a space
const A = '0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' '), inv = (s: string) => s.replace(/./g, (c) => (c === '1' ? '0' : '1')), R = A.map(inv), G = R.map((s) => [...s].reverse().join(''));
const P = 'LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL'.split(' ');
export const check = (d: string) => String((10 - ([...d].reverse().reduce((s, c, i) => s + +c * (i % 2 ? 1 : 3), 0) % 10)) % 10);
export const ean13 = (d: string) => '101' + [...d.slice(1, 7)].map((c, i) => (P[+d[0]][i] === 'L' ? A : G)[+c]).join('') + '01010' + [...d.slice(7)].map((c) => R[+c]).join('') + '101';
export const ean8 = (d: string) => '101' + [...d.slice(0, 4)].map((c) => A[+c]).join('') + '01010' + [...d.slice(4)].map((c) => R[+c]).join('') + '101';
const W = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
// Code 128: set C packs two digits into one sign, set B holds all printable ASCII
export function code128(t: string) {
  const v: number[] = []; let c = /^\d{4}|^\d\d$/.test(t); v.push(c ? 105 : 104);
  for (let i = 0; i < t.length; ) {
    if (c) { if (/^\d\d/.test(t.slice(i))) { v.push(+t.substr(i, 2)); i += 2; } else { v.push(100); c = false; } }
    else { const run = t.slice(i).match(/^\d+/)?.[0].length || 0, end = i + run === t.length; if (run >= (end ? 4 : 6) && run % 2 === 0) { v.push(99); c = true; } else { v.push(t.charCodeAt(i) - 32); i++; } }
  }
  v.push(v.reduce((s, x, i) => s + x * (i || 1), 0) % 103, 106);
  return v.map((x) => [...W[x]].map((n, i) => (i % 2 ? '0' : '1').repeat(+n)).join('')).join('');
}
