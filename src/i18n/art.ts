// Words inside the small drawings. Each language gets its own word, written by hand, so it is right and there at once.
// Order: আমি (I, me) · the name of the Bangla language · sample letters · ten
const W: Record<string, [string, string, string, string]> = {
  en: ['Me', 'Bangla', 'Ab', 'ten'], de: ['Ich', 'Bengalisch', 'Ab', 'zehn'], fr: ['Moi', 'Bengali', 'Ab', 'dix'], es: ['Yo', 'Bengalí', 'Ab', 'diez'], it: ['Io', 'Bengalese', 'Ab', 'dieci'], pt: ['Eu', 'Bengali', 'Ab', 'dez'], nl: ['Ik', 'Bengaals', 'Ab', 'tien'],
  pl: ['Ja', 'Bengalski', 'Ab', 'dziesięć'], sv: ['Jag', 'Bengali', 'Ab', 'tio'], da: ['Jeg', 'Bengali', 'Ab', 'ti'], no: ['Jeg', 'Bengali', 'Ab', 'ti'], fi: ['Minä', 'Bengali', 'Ab', 'kymmenen'], cs: ['Já', 'Bengálsky', 'Ab', 'deset'], hu: ['Én', 'Bengáli', 'Ab', 'tíz'],
  ro: ['Eu', 'Bengali', 'Ab', 'zece'], el: ['Εγώ', 'Μπενγκάλι', 'Αβ', 'δέκα'], tr: ['Ben', 'Bengalce', 'Ab', 'on'], ar: ['أنا', 'البنغالية', 'أب', 'عشرة'], hi: ['मैं', 'बांग्ला', 'कख', 'दस'],
};
const AT: Record<string, number> = { 'আমি': 0, 'আমি ': 1, 'কখ': 2, 'ক খ': 2, 'এক শত': 3 };
const FIX: Record<string, string> = { '১২৫': '10', 'পঁচিশ': '', 'ক': 'A', 'খ': 'B', 'গ': 'C', 'ঘ': 'D' };
/** lang is empty for the page as it was written */
export function drawWords(lang: string) {
  for (const e of document.querySelectorAll<SVGTextElement>('text[data-a]')) {
    const k = e.dataset.a!, w = W[lang], z = (e.dataset.z ||= e.getAttribute('font-size') || ''), max = +(e.dataset.w || 0);
    e.textContent = !w ? k.trim() : k in AT ? w[AT[k]] : FIX[k] ?? k.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
    if (!max) continue; e.setAttribute('font-size', w && AT[k] === 3 ? '12' : z); const n = e.getComputedTextLength(); if (n > max) e.setAttribute('font-size', (+e.getAttribute('font-size')! * max / n).toFixed(2));
  }
}
