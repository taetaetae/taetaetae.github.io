import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { getPosts, thumbnailPath } from '../../lib/posts';

export async function getStaticPaths() {
  const posts = await getPosts();
  return posts
    .filter((post) => thumbnailPath(post))
    .map((post) => ({ params: { slug: post.slug }, props: { source: post.thumbnail } }));
}

export const GET: APIRoute = async ({ props }) => {
  const image = await sharp(`static${decodeURI(props.source)}`)
    .resize({ width: 504, height: 336, fit: 'cover' })
    .webp({ quality: 72 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/webp' } });
};
