import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix, sep } from 'node:path';
import sharp from 'sharp';

const SOURCE_DIR = 'static';
const CACHE_DIR = '.cache/images';
const STILL_WIDTHS = [800, 1600];
const ANIMATED_WIDTH = 800;
const OPTIMIZABLE = /\.(jpe?g|png|gif)$/i;
const STILL_QUALITY = 80;
const ANIMATED_QUALITY = 55;

export interface ImageVariant {
  width: number;
  path: string;
  name: string;
}

export interface ImageInfo {
  src: string;
  file: string;
  width: number;
  height: number;
  animated: boolean;
  variants: ImageVariant[];
}

const normalize = (src: string) => {
  try {
    return decodeURI(src).normalize('NFC');
  } catch {
    return src.normalize('NFC');
  }
};

const walk = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)],
  );

const variantWidths = (width: number, animated: boolean) =>
  animated
    ? [Math.min(width, ANIMATED_WIDTH)]
    : [...new Set(STILL_WIDTHS.map((target) => Math.min(width, target)))];

const describe = async (file: string): Promise<ImageInfo | null> => {
  const metadata = await sharp(file).metadata();
  if (!metadata.width || !metadata.height) return null;
  const rotated = (metadata.orientation ?? 1) >= 5;
  const width = rotated ? metadata.height : metadata.width;
  const height = rotated ? metadata.width : metadata.height;
  const animated = (metadata.pages ?? 1) > 1;
  const src = normalize(`/${file.slice(SOURCE_DIR.length + 1).split(sep).join(posix.sep)}`);
  const id = createHash('sha1').update(src).digest('hex').slice(0, 16);
  return {
    src,
    file,
    width,
    height,
    animated,
    variants: variantWidths(width, animated).map((variantWidth) => ({
      width: variantWidth,
      name: `${id}-${variantWidth}`,
      path: `/optimized/${id}-${variantWidth}.webp`,
    })),
  };
};

const sources = existsSync(join(SOURCE_DIR, 'images'))
  ? walk(join(SOURCE_DIR, 'images')).filter((file) => OPTIMIZABLE.test(file))
  : [];

const described = await Promise.all(sources.map((file) => describe(file).catch(() => null)));

const manifest = new Map(
  described.filter((info): info is ImageInfo => info !== null).map((info) => [info.src, info]),
);

export const imageInfo = (src: string) => manifest.get(normalize(src));

export const allVariants = () =>
  [...manifest.values()].flatMap((info) => info.variants.map((variant) => ({ info, variant })));

const cachedRender = async (original: Buffer, settings: string, render: () => Promise<Buffer>) => {
  const key = createHash('sha1').update(original).update(settings).digest('hex');
  const cached = join(CACHE_DIR, key);
  if (existsSync(cached)) return readFileSync(cached);
  const output = await render();
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(cached, output);
  return output;
};

export const renderVariant = async (info: ImageInfo, width: number) => {
  const original = readFileSync(info.file);
  const quality = info.animated ? ANIMATED_QUALITY : STILL_QUALITY;
  return cachedRender(original, `webp:${width}:${quality}`, () =>
    sharp(original, { animated: info.animated })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer(),
  );
};

export const SHARE_IMAGE = { width: 1200, height: 630 };

export const renderShareImage = async (src: string) => {
  const original = readFileSync(join(SOURCE_DIR, normalize(src)));
  return cachedRender(original, `share:${SHARE_IMAGE.width}x${SHARE_IMAGE.height}:82`, () =>
    sharp(original)
      .rotate()
      .resize({ ...SHARE_IMAGE, fit: 'cover' })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer(),
  );
};

export const responsiveAttributes = (src: string, sizes: string) => {
  const info = imageInfo(src);
  if (!info) return { src };
  const fallback = info.variants[0];
  const largest = info.variants[info.variants.length - 1];
  return {
    src: fallback.path,
    srcset: info.variants.map((variant) => `${variant.path} ${variant.width}w`).join(', '),
    sizes,
    width: info.width,
    height: info.height,
    zoom: largest.path,
  };
};
