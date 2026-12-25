import type { APIRoute } from 'astro';
import { SITE } from '../../consts';
import { renderCard } from '../../lib/og';
import { getPosts } from '../../lib/posts';

export async function getStaticPaths() {
  const posts = await getPosts();
  return [
    { params: { slug: 'site' }, props: { title: SITE.description, footer: SITE.author } },
    ...posts
      .filter((post) => post.shareImage.endsWith('.png'))
      .map((post) => ({
        params: { slug: post.slug },
        props: { title: post.title, footer: post.dateText.replaceAll('-', '.') },
      })),
  ];
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderCard({ title: props.title, footer: props.footer })), {
    headers: { 'Content-Type': 'image/png' },
  });
