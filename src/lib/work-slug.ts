import { Work } from '@/types/contentful';

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// The slug field is optional in Contentful: fall back to the title so a work
// without one still gets a stable URL.
export const workSlug = (work: Work) =>
  work.fields.slug || slugify(work.fields.title);

// Asset URLs from Contentful are protocol-relative ("//images.ctfassets.net/...").
export const assetUrl = (url?: string) =>
  url ? (url.startsWith('//') ? `https:${url}` : url) : undefined;

// Contentful's image API: a resized WebP for each width, as a srcset.
// Files of this site ("/projects/...") are served as they are.
const ctfQuery = (url: string, w: number) =>
  url.startsWith('/') ? url : `${url}${url.includes('?') ? '&' : '?'}w=${w}&fm=webp&q=80`;
export const ctfSrc = (url: string, w = 1080) => ctfQuery(url, w);
export const ctfSrcSet = (url: string, widths = [480, 768, 1080, 1440]) =>
  widths.map((w) => `${ctfQuery(url, w)} ${w}w`).join(', ');

// The cover's pixel size as Contentful records it (a 16:9 screen when it does not).
export const assetSize = (work: Work) => {
  const img = work.fields.image?.fields?.file?.details?.image;
  return img?.width && img?.height ? { width: img.width, height: img.height } : { width: 1600, height: 900 };
};
