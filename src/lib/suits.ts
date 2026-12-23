// Formal clothes, drawn as SVG so any colour works and nothing has to be downloaded.
// Drawing size 1600 × 1500. The neck stands at x = 800; a face is 400 wide; the collar closes at y = 400.
export type Wear = { coat?: string; shirt: string; tie?: string; band?: boolean };
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const dark = (c: string, k: number) => mix(c, '#05060c', k), light = (c: string, k: number) => mix(c, '#ffffff', k);
// Every shape is written for the left half and mirrored
const both = (s: string) => `<g>${s}</g><g transform="matrix(-1 0 0 1 1600 0)">${s}</g>`;
const defs = `<filter id="b4" filterUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1500" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4"/></filter><filter id="b10" filterUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1500" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="10"/></filter><filter id="b26" filterUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1500" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="wool" filterUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1500" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55 .8" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 .9 0 0 -.62"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="cot" filterUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1500" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".9 .9" numOctaves="2" seed="9" result="n"/><feColorMatrix in="n" values="0 0 0 0 .35  0 0 0 0 .38  0 0 0 0 .45  .5 .5 0 0 -.4"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="wave" filterUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1500" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".004 .011" numOctaves="2" seed="21" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 .02  1.5 0 0 0 -.6"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
const BODY = 'M800 404 L762 402 C690 368 634 290 622 206 L604 230 C560 300 452 350 330 396 C190 446 96 520 62 660 C30 800 14 1150 8 1500 L800 1500Z';
const SHIRT = 'M800 404 L762 402 C690 368 634 290 622 206 L606 232 C600 300 470 352 360 392 C200 446 110 520 76 660 C44 800 30 1150 24 1500 L800 1500Z';
const cloth = (path: string, c: string, kind: 'wool' | 'cot', depth = 0.14) => `<path d="${path}" fill="${c}"/><path d="${path}" fill="#000" filter="url(#wave)" opacity="${depth}"/><path d="${path}" fill="#000" filter="url(#${kind})" opacity="${kind === 'wool' ? 0.3 : 0.2}"/>`;

// The shapes are bent to natural proportions: the collar stays low and close to the neck (fit = half its width, 178 as drawn)
const bend = (svg: string, fit: number) => {
  const X = (x: number, y: number) => { const d = x - 800, a = Math.abs(d), n = a < 210 ? 1 : a > 520 ? 0 : (520 - a) / 310, v = y < 620 ? 1 : y > 1000 ? 0 : (1000 - y) / 380; return 800 + d * (1 + (fit / 178 - 1) * n * v); };
  const Y = (y: number) => (y < 404 ? 404 - (404 - y) * 0.6 : y < 700 ? 404 + (y - 404) * 0.86 : y - 41), f = (v: number) => +v.toFixed(1);
  return svg.replace(/ d="([^"]+)"/g, (_, d: string) => { let cx = 0, cy = 0; return ' d="' + d.replace(/([MLCQVHZ])([^MLCQVHZ]*)/g, (_m, c: string, t: string) => { const n = (t.match(/-?\d*\.?\d+/g) || []).map(Number); if (c === 'Z') return 'Z'; if (c === 'V') { cy = n[0]; return `L${f(X(cx, cy))} ${f(Y(cy))}`; } if (c === 'H') { cx = n[0]; return `L${f(X(cx, cy))} ${f(Y(cy))}`; } const o: number[] = []; for (let i = 0; i < n.length; i += 2) { cx = n[i]; cy = n[i + 1]; o.push(f(X(cx, cy)), f(Y(cy))); } return c + o.join(' '); }) + '"'; }).replace(/ cy="([\d.]+)"/g, (_, y) => ` cy="${f(Y(+y))}"`);
};
/** back goes behind the neck, front goes over it */
const step = (c: string, k: number) => light(c, parseInt(c.slice(3, 5), 16) < 110 ? k * 0.3 : k);
export function wear({ coat, shirt, tie, band }: Wear, fit = 160) {
  const wrap = (s: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1500" viewBox="0 0 1600 1500"><defs>${defs}</defs>${bend(s, fit)}</svg>`;
  const sh = dark(shirt, 0.34), sh2 = dark(shirt, 0.16);
  const back = `${coat ? both(`<path d="M800 186 C712 186 644 200 600 246 L640 330 L800 330Z" fill="${dark(coat, 0.35)}"/>`) : ''}${both(`<path d="M800 152 C712 152 646 170 612 220 L640 400 L800 420Z" fill="${dark(shirt, 0.13)}"/><path d="M800 190 C730 190 672 208 640 262 L660 400 L800 420Z" fill="${dark(shirt, 0.45)}" filter="url(#b10)"/>`)}`;
  if (band) {
    // Panjabi: standing band collar, placket and buttons
    const f = `${both(cloth(SHIRT, shirt, 'cot', 0.05))}
      ${both(`<path d="M330 396 C300 560 300 800 316 1100" fill="none" stroke="${sh}" stroke-width="22" filter="url(#b26)" opacity=".35"/><path d="M610 330 C560 420 470 520 350 610" fill="none" stroke="${sh}" stroke-width="20" filter="url(#b26)" opacity=".3"/>`)}
      <path d="M752 404 L752 1500 L848 1500 L848 404Z" fill="${step(shirt, 0.2)}"/><path d="M752 420V1500M848 420V1500" stroke="${sh}" stroke-width="5" filter="url(#b4)"/><path d="M764 420V1500M836 420V1500" stroke="${sh}" stroke-width="1.6" stroke-dasharray="7 5" opacity=".7"/>
      ${[520, 720, 920, 1120].map((y) => `<circle cx="800" cy="${y + 3}" r="13" fill="${sh}" filter="url(#b4)"/><circle cx="800" cy="${y}" r="11.5" fill="${light(shirt, 0.5)}" stroke="${sh}" stroke-width="2"/><circle cx="797" cy="${y}" r="1.8" fill="${sh}"/><circle cx="803" cy="${y}" r="1.8" fill="${sh}"/>`).join('')}
      ${both(`<path d="M622 238 C640 330 712 398 806 416 L806 492 C690 474 606 392 588 268Z" fill="${sh}" filter="url(#b10)" opacity=".8" transform="translate(0 12)"/><path d="M626 206 C644 306 716 382 803 402 L803 474 C690 458 606 376 590 262Z" fill="${step(shirt, 0.25)}"/><path d="M590 262 C606 376 690 458 803 474" fill="none" stroke="${sh}" stroke-width="4"/><path d="M598 262 C616 366 694 444 803 461M630 220 C650 312 720 382 803 412" fill="none" stroke="${sh}" stroke-width="1.6" stroke-dasharray="7 5" opacity=".7"/>`)}
      <path d="M803 402V474" stroke="${sh}" stroke-width="4"/>`;
    return { back: wrap(back), front: wrap(f) };
  }
  let f = both(cloth(SHIRT, shirt, 'cot', 0.05));
  if (!coat) f += both(`<path d="M330 396 C300 560 300 800 316 1100" fill="none" stroke="${sh}" stroke-width="22" filter="url(#b26)" opacity=".35"/><path d="M590 360 C540 450 450 540 340 620" fill="none" stroke="${sh}" stroke-width="18" filter="url(#b26)" opacity=".3"/><path d="M560 300 C470 372 380 404 250 446" fill="none" stroke="${sh}" stroke-width="3" opacity=".45"/>`);
  // Button front of the shirt
  f += `<path d="M764 470V1500M836 470V1500" stroke="${sh}" stroke-width="4" filter="url(#b4)" opacity=".8"/><path d="M773 470V1500M827 470V1500" stroke="${sh}" stroke-width="1.4" stroke-dasharray="7 5" opacity=".6"/>${tie ? '' : [560, 770, 980, 1190].map((y) => `<circle cx="800" cy="${y + 3}" r="12" fill="${sh}" filter="url(#b4)"/><circle cx="800" cy="${y}" r="10.5" fill="${light(shirt, 0.6)}" stroke="${sh}" stroke-width="2"/>`).join('')}`;
  if (tie) {
    const td = dark(tie, 0.45), tl = light(tie, 0.16), blade = 'M766 494 C748 700 716 980 704 1180 L800 1320 L896 1180 C884 980 852 700 834 494Z', knot = 'M738 396 C760 386 840 386 862 396 C858 440 846 476 836 500 C820 510 780 510 764 500 C754 476 742 440 738 396Z';
    f += `<path d="${blade}" fill="#1a2233" opacity=".45" filter="url(#b10)" transform="translate(10 10)"/><path d="${blade}" fill="${tie}"/>
      <clipPath id="bl"><path d="${blade}"/></clipPath><g clip-path="url(#bl)">${Array.from({ length: 22 }, (_, i) => `<path d="M660 ${470 + i * 52}L940 ${330 + i * 52}" stroke="${light(tie, 0.3)}" stroke-width="5" opacity=".5"/>`).join('')}<path d="M800 496 C790 600 806 720 798 900" fill="none" stroke="${td}" stroke-width="20" filter="url(#b10)"/><path d="M760 494 C742 700 712 980 700 1180" fill="none" stroke="${td}" stroke-width="22" filter="url(#b10)"/><path d="M838 494 C858 700 890 980 902 1180" fill="none" stroke="${td}" stroke-width="30" filter="url(#b10)"/><path d="M782 520 C770 700 750 960 744 1160" fill="none" stroke="${tl}" stroke-width="12" filter="url(#b10)" opacity=".8"/><path d="M740 494H860V530H740Z" fill="${td}" filter="url(#b10)"/></g>
      <path d="${knot}" fill="${tie}"/><clipPath id="kn"><path d="${knot}"/></clipPath><g clip-path="url(#kn)">${Array.from({ length: 6 }, (_, i) => `<path d="M720 ${370 + i * 30}L880 ${440 + i * 30}" stroke="${light(tie, 0.3)}" stroke-width="5" opacity=".5"/>`).join('')}<path d="M868 380 C862 440 850 480 838 510" fill="none" stroke="${td}" stroke-width="32" filter="url(#b10)"/><path d="M730 380 C740 440 752 480 764 510" fill="none" stroke="${td}" stroke-width="16" filter="url(#b10)"/><path d="M786 404 C784 440 786 470 790 496" fill="none" stroke="${tl}" stroke-width="16" filter="url(#b10)"/><path d="M730 398H870" stroke="${td}" stroke-width="22" filter="url(#b10)"/></g>`;
  }
  // Collar of the shirt: shadow, the folded wing, its rolled upper edge and the stitched line
  const wing = tie ? 'M622 206 C634 290 690 368 762 402 L738 470 L664 588 C620 500 588 390 584 268Z' : 'M622 206 C634 300 694 392 784 440 L706 606 C640 520 592 400 584 268Z';
  const edge = tie ? 'M762 402 L738 470 L664 588 C620 500 588 390 584 268' : 'M784 440 L706 606 C640 520 592 400 584 268';
  f += both(`<path d="${wing}" fill="#1c2436" opacity=".5" filter="url(#b10)" transform="translate(7 13)"/><path d="${wing}" fill="${light(shirt, 0.3)}"/><path d="${wing}" fill="#000" filter="url(#cot)" opacity=".16"/><path d="${edge}" fill="none" stroke="${sh}" stroke-width="3"/><path d="M622 206 C634 290 690 368 762 402" fill="none" stroke="${light(shirt, 0.75)}" stroke-width="9" filter="url(#b4)"/><path d="M604 262 C612 370 640 480 672 560" fill="none" stroke="${sh2}" stroke-width="22" filter="url(#b10)" opacity=".7"/>`);
  if (coat) {
    const cd = dark(coat, 0.55), cl = light(coat, 0.13);
    // Front of the jacket, open from the neck down to the button
    const front = 'M604 230 C566 300 452 350 330 396 C190 446 96 520 62 660 C30 800 14 1150 8 1500 L800 1500 L800 1230 C740 1050 640 760 596 520 C578 420 580 320 604 230Z';
    const lapel = 'M604 230 C580 320 578 420 596 520 C640 760 740 1050 800 1230 L770 1240 C640 1080 470 860 396 690 L372 610 L452 596 L470 520 C500 400 552 300 604 230Z';
    const collar = 'M604 230 C580 320 578 400 590 480 L560 508 L470 520 L440 500 C470 390 530 296 604 230Z';
    f += both(`<path d="${front}" fill="#0a0e18" opacity=".55" filter="url(#b10)" transform="translate(12 6)"/>${cloth(front, coat, 'wool', 0.12)}<clipPath id="fr"><path d="${front}"/></clipPath><g clip-path="url(#fr)">
      <path d="M330 396 C292 520 286 700 318 960" fill="none" stroke="${cd}" stroke-width="7" filter="url(#b4)"/><path d="M344 400 C306 520 302 700 334 960" fill="none" stroke="${cl}" stroke-width="18" filter="url(#b10)" opacity=".7"/>
      <path d="M330 420 C200 470 120 560 90 760" fill="none" stroke="${cl}" stroke-width="40" filter="url(#b26)" opacity=".8"/><path d="M540 316 C470 356 420 378 350 404" fill="none" stroke="${cl}" stroke-width="22" filter="url(#b10)" opacity=".8"/><path d="M300 760 C330 900 330 1100 300 1400" fill="none" stroke="${cd}" stroke-width="60" filter="url(#b26)" opacity=".45"/>
      <path d="${lapel}" fill="#04060c" opacity=".75" filter="url(#b10)" transform="translate(-8 10)"/>${cloth(lapel, light(coat, 0.05), 'wool', 0.08)}
      <path d="M596 520 C640 760 740 1050 800 1230" fill="none" stroke="${cl}" stroke-width="20" filter="url(#b10)"/><path d="M770 1240 C640 1080 470 860 396 690 L372 610 L452 596" fill="none" stroke="${cd}" stroke-width="2.2"/>
      ${cloth(collar, light(coat, 0.07), 'wool', 0.06)}<path d="M440 500 L470 520 L560 508 L590 480" fill="none" stroke="${cd}" stroke-width="3"/><path d="M440 500 C470 390 530 296 604 230" fill="none" stroke="${cd}" stroke-width="2.4"/><path d="M604 236 C580 320 578 400 592 486" fill="none" stroke="${cl}" stroke-width="16" filter="url(#b10)"/></g>`);
  }
  // Light comes from the upper left
  f += `<linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".05"/><stop offset=".35" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient><path d="${coat ? BODY : SHIRT}" fill="url(#lg)"/><path d="${coat ? BODY : SHIRT}" fill="url(#lg)" transform="matrix(-1 0 0 1 1600 0)"/>`;
  return { back: wrap(back), front: wrap(f) };
}
