import type { APIRoute } from 'astro';
import { renderShareImage } from '../../lib/images';
import { getPosts } from '../../lib/posts';

export async function getStaticPaths() {
  const posts = await getPosts();
  return posts
    .filter((post) => post.shareImage.endsWith('.jpg'))
    .map((post) => ({ params: { slug: post.slug }, props: { cover: post.cover } }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderShareImage(props.cover)), {
    headers: { 'Content-Type': 'image/jpeg' },
  });
