import type { APIRoute } from 'astro';
import { allVariants, renderVariant } from '../../lib/images';

export function getStaticPaths() {
  return allVariants().map(({ info, variant }) => ({
    params: { file: variant.name },
    props: { info, width: variant.width },
  }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderVariant(props.info, props.width)), {
    headers: { 'Content-Type': 'image/webp' },
  });
