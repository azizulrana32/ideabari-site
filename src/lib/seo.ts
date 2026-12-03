import site from '../data/site.json';

export const SITE = 'https://ideabari.com';
export const AUTHOR_PATH = '/author/md-azizul-islam/';
export const abs = (path: string) => new URL(path, SITE).href;

export const person = {
  '@type': 'Person', '@id': `${SITE}${AUTHOR_PATH}#person`, name: 'Md Azizul Islam', url: abs(AUTHOR_PATH),
  image: abs(site.portfolio.photo), jobTitle: site.portfolio.role, worksFor: { '@id': `${SITE}/#org` },
};
export const org = {
  '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Idea Bari', alternateName: ['আইডিয়া বাড়ি', 'IdeaBari', 'ideabari'],
  url: `${SITE}/`, logo: { '@type': 'ImageObject', url: abs('/logo.png') }, founder: { '@id': person['@id'] }, sameAs: site.socials.map((s) => s.url),
};

// Bangla when a good part of the letters are Bangla
export const langOf = (text: string) => {
  const bn = (text.match(/[ঀ-৿]/g) || []).length;
  const en = (text.match(/[A-Za-z]/g) || []).length;
  return bn > en ? 'bn' : 'en';
};

const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`>]/g, '').replace(/\s+/g, ' ').trim();

// Reads the "## সাধারণ প্রশ্ন" / "## FAQ" part of a post: each **question?** line followed by its answer
export const faqOf = (body: string) => {
  const part = body.replace(/\r/g, '').split(/^## /m).find((p) => /^(সাধারণ প্রশ্ন|FAQ)/i.test(p));
  if (!part) return [];
  return [...part.matchAll(/^\*\*(.+?\?)\*\*[ \t]*\n+([\s\S]*?)(?=\n\s*\n|$(?![\s\S]))/gm)]
    .map((m) => ({ '@type': 'Question', name: plain(m[1]), acceptedAnswer: { '@type': 'Answer', text: plain(m[2]) } }));
};
