import { getCollection, type CollectionEntry } from 'astro:content';
import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

export interface Post {
  entry: CollectionEntry<'posts'>;
  slug: string;
  path: string;
  title: string;
  date: Date;
  dateText: string;
  year: string;
  categories: string[];
  tags: string[];
  cover?: string;
  shareImage: string;
  series?: string;
  thumbnail?: string;
  excerpt: string;
  minutes: number;
  firstParagraphIndented: boolean;
}

export const slugify = (value: string) => value.trim().toLowerCase().replace(/\s+/g, '-');

const withSlashes = (value: string) => `/${value.trim().toLowerCase().replace(/^\/+|\/+$/g, '')}/`;

const localImage = (src?: string) =>
  src?.startsWith('/') && existsSync(`static${decodeURI(src)}`) ? src : undefined;

const plainText = (markdown: string) =>
  markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^!\[[^\]]*\]\([^)]*\)\s*\n.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_`~|\\]/g, '')
    .replace(/[\s\u3000]+/g, ' ')
    .trim();

const truncate = (text: string, length: number) =>
  text.length <= length ? text : `${text.slice(0, length).trimEnd()}…`;

const writtenDate = (source: string) => source.match(/^date\s*:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1];

const startsWithIndent = (source: string) => /^---\n[\s\S]*?\n---[\n\r ]*\u3000/.test(source);

const toPost = (entry: CollectionEntry<'posts'>): Post => {
  const slug = basename(entry.filePath ?? entry.id, '.md').toLowerCase();
  const text = plainText(entry.body ?? '');
  const source = entry.filePath ? readFileSync(entry.filePath, 'utf8') : '';
  const dateText = writtenDate(source) ?? entry.data.date.toISOString().slice(0, 10);
  const cover = entry.data.featuredImage;
  return {
    entry,
    slug,
    path: entry.data.url ? withSlashes(entry.data.url) : `/posts/${slug}/`,
    title: entry.data.title,
    date: entry.data.date,
    dateText,
    year: dateText.slice(0, 4),
    categories: [...new Set(entry.data.categories.map((category) => category.toLowerCase()))],
    tags: [...new Set(entry.data.tags)],
    cover,
    shareImage: localImage(cover) ? `/og/${slug}.jpg` : `/og/${slug}.png`,
    series: entry.data.series,
    thumbnail: localImage(entry.data.featuredImagePreview) ?? localImage(cover),
    excerpt: entry.data.description ?? truncate(text, 160),
    minutes: Math.max(1, Math.round(text.length / 500)),
    firstParagraphIndented: startsWithIndent(source),
  };
};

let cached: Promise<Post[]> | undefined;

export const getPosts = () =>
  (cached ??= getCollection('posts', ({ data }) => !data.draft).then((entries) =>
    entries.map(toPost).sort((a, b) => b.date.getTime() - a.date.getTime()),
  ));

export interface Term {
  name: string;
  slug: string;
  posts: Post[];
}

export const groupByTerm = (posts: Post[], pick: (post: Post) => string[]): Term[] => {
  const terms = new Map<string, Term>();
  for (const post of posts) {
    for (const name of pick(post)) {
      const slug = slugify(name);
      const term = terms.get(slug) ?? { name, slug, posts: [] };
      term.posts.push(post);
      terms.set(slug, term);
    }
  }
  return [...terms.values()].sort(
    (a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name),
  );
};

export const groupByYear = (posts: Post[]) => {
  const years = new Map<string, Post[]>();
  for (const post of posts) years.set(post.year, [...(years.get(post.year) ?? []), post]);
  return [...years.entries()].sort(([a], [b]) => b.localeCompare(a));
};

const GENERIC_TAG = /^archives-/;

export const seriesOf = (posts: Post[], post: Post) =>
  post.series
    ? posts.filter((other) => other.series === post.series).sort((a, b) => a.date.getTime() - b.date.getTime())
    : [];

export const relatedTo = (posts: Post[], post: Post, limit = 3) => {
  const frequency = new Map<string, number>();
  for (const other of posts) for (const tag of other.tags) frequency.set(tag, (frequency.get(tag) ?? 0) + 1);
  const own = new Set(post.tags.filter((tag) => !GENERIC_TAG.test(tag)));
  const candidates = posts.filter((other) => other !== post && !(post.series && other.series === post.series));
  const distance = (other: Post) => Math.abs(other.date.getTime() - post.date.getTime());
  const byTag = candidates
    .map((other) => ({
      other,
      score: other.tags.reduce((sum, tag) => sum + (own.has(tag) ? 1 / (frequency.get(tag) ?? 1) : 0), 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || distance(a.other) - distance(b.other))
    .map(({ other }) => other);
  const byCategory = candidates
    .filter((other) => !byTag.includes(other) && other.categories.some((category) => post.categories.includes(category)))
    .sort((a, b) => distance(a) - distance(b));
  return [...byTag, ...byCategory].slice(0, limit);
};

export const thumbnailPath = (post: Post) => (post.thumbnail ? `/thumbs/${post.slug}.webp` : undefined);
