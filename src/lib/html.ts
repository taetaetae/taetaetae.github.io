import { ADSENSE, SITE } from '../consts';
import { imageInfo, responsiveAttributes } from './images';

const MAX_IMAGE_HEIGHT = 560;
const COLUMN_WIDTH = 720;

const enhanceImage = (tag: string) => {
  const src = tag.match(/\ssrc="([^"]+)"/)?.[1] ?? '';
  const info = imageInfo(src);
  if (!info) return `${tag.replace(/\s*\/?>$/, '')} loading="lazy" decoding="async">`;
  const scale = Math.min(1, MAX_IMAGE_HEIGHT / info.height);
  const displayWidth = Math.round(info.width * scale);
  const displayHeight = Math.round(info.height * scale);
  const sizes = `(max-width: 760px) min(calc(100vw - 2.25rem), ${displayWidth}px), ${Math.min(displayWidth, COLUMN_WIDTH)}px`;
  const { src: optimized, srcset, zoom } = responsiveAttributes(src, sizes);
  return `${tag
    .replace(/\s*\/?>$/, '')
    .replace(/\ssrc="[^"]+"/, ` src="${optimized}"`)} srcset="${srcset}" sizes="${sizes}" width="${displayWidth}" height="${displayHeight}" data-zoom="${zoom}" loading="lazy" decoding="async">`;
};

const toFigures = (html: string) =>
  html.replace(
    /<p>\s*(<img\b[^>]*>)\s*(?:<br\s*\/?>)?\s*([\s\S]*?)<\/p>/g,
    (paragraph, image: string, caption: string) => {
      if (caption.includes('<img')) return paragraph;
      const text = caption.trim();
      return `<figure>${image}${text ? `<figcaption>${text}</figcaption>` : ''}</figure>`;
    },
  );

const youtubeEmbed = (id: string) =>
  `<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube 영상" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;

const toEmbeds = (html: string) =>
  html.replace(
    /<p>\s*(?:<a [^>]*>)?https:\/\/www\.youtube\.com\/watch\?v=([\w-]+)(?:<\/a>)?\s*<\/p>/g,
    (_, id: string) => youtubeEmbed(id),
  );

const openExternalLinksInNewTab = (html: string) =>
  html.replace(/<a href="(https?:\/\/[^"]+)"/g, (anchor, href: string) =>
    href.startsWith(SITE.url) ? anchor : `${anchor} target="_blank" rel="noopener noreferrer"`,
  );

export const adUnit = `<div class="ad"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"></script><ins class="adsbygoogle" style="display:block" data-ad-client="${ADSENSE.client}" data-ad-slot="${ADSENSE.slot}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>`;

const insertMidArticleAd = (html: string) => {
  const containers = /<(\/?)(blockquote|ul|ol|table|figure|pre|details|p)\b[^>]*>/g;
  const paragraphEnds: number[] = [];
  let depth = 0;
  for (const match of html.matchAll(containers)) {
    const [tag, closing, name] = match;
    if (name === 'p') {
      if (closing && depth === 0) paragraphEnds.push(match.index + tag.length);
    } else {
      depth += closing ? -1 : 1;
    }
  }
  if (paragraphEnds.length <= 2) return html;
  const position = paragraphEnds[Math.floor(paragraphEnds.length / 2)];
  return `${html.slice(0, position)}${adUnit}${html.slice(position)}`;
};

const restoreFirstParagraphIndent = (html: string) => html.replace(/^\s*<p>(?!\u3000)/, '<p>\u3000');

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const fillMissingAlt = (html: string, title: string) => {
  let order = 0;
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    order += 1;
    const fallback = ` alt="${escapeAttribute(`${title} - 이미지 ${order}`)}"`;
    if (/\salt=""/.test(tag)) return tag.replace(/\salt=""/, fallback);
    return /\salt=/.test(tag) ? tag : tag.replace(/^<img/, `<img${fallback}`);
  });
};

export const enhanceArticleHtml = (html: string, { title = '', firstParagraphIndented = false } = {}) =>
  insertMidArticleAd(
    fillMissingAlt(
      openExternalLinksInNewTab(
        toEmbeds(toFigures(firstParagraphIndented ? restoreFirstParagraphIndent(html) : html)),
      ),
      title,
    ).replace(/<img\b[^>]*>/g, enhanceImage),
  );
