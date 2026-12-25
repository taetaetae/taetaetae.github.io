import type { APIRoute } from 'astro';
import { SITE } from '../consts';
import { getPosts } from '../lib/posts';

const FEED_SIZE = 20;

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async () => {
  const posts = (await getPosts()).slice(0, FEED_SIZE);
  const items = posts
    .map((post) => {
      const link = new URL(post.path, SITE.url).href;
      return `<item><title>${escapeXml(post.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${post.date.toUTCString()}</pubDate><description>${escapeXml(post.excerpt)}</description>${post.categories.map((category) => `<category>${escapeXml(category)}</category>`).join('')}</item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:atom="http://www.w3.org/2005/Atom" version="2.0">
<channel>
<title>${escapeXml(SITE.title)}</title>
<link>${SITE.url}/</link>
<description>${escapeXml(SITE.description)}</description>
<language>ko</language>
<image><url>${SITE.url}${SITE.avatar}</url><title>${escapeXml(SITE.title)}</title><link>${SITE.url}/</link></image>
<lastBuildDate>${(posts[0]?.date ?? new Date()).toUTCString()}</lastBuildDate>
<atom:link href="${SITE.url}/index.xml" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
