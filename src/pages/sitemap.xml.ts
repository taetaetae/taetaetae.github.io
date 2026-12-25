import type { APIRoute } from 'astro';
import { SITE } from '../consts';
import { getPosts, groupByTerm } from '../lib/posts';

const entry = (path: string, lastmod?: string) =>
  `<url><loc>${new URL(path, SITE.url).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const latest = posts[0]?.date.toISOString();
  const urls = [
    entry('/', latest),
    entry('/posts/', latest),
    ...posts.map((post) => entry(post.path, post.date.toISOString())),
    entry('/tags/'),
    ...groupByTerm(posts, (post) => post.tags).map((term) => entry(`/tags/${term.slug}/`)),
    entry('/categories/'),
    ...groupByTerm(posts, (post) => post.categories).map((term) => entry(`/categories/${term.slug}/`)),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
