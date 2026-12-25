import { readFileSync } from 'node:fs';
import satori from 'satori';
import sharp from 'sharp';
import { SITE } from '../consts';

const WIDTH = 1200;
const HEIGHT = 630;
const FONT_DIR = 'node_modules/pretendard/dist/public/static';

const fonts = [
  { name: 'Pretendard', data: readFileSync(`${FONT_DIR}/Pretendard-Regular.otf`), weight: 400 as const, style: 'normal' as const },
  { name: 'Pretendard', data: readFileSync(`${FONT_DIR}/Pretendard-Bold.otf`), weight: 700 as const, style: 'normal' as const },
];

const element = (style: Record<string, unknown>, children: unknown) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

const withoutEmoji = (text: string) => text.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').trim();

const titleSize = (title: string) => (title.length > 44 ? 52 : title.length > 26 ? 62 : 76);

export const renderCard = async ({ title, footer }: { title: string; footer: string }) => {
  const heading = withoutEmoji(title);
  const tree = element(
    {
      width: WIDTH,
      height: HEIGHT,
      boxSizing: 'border-box',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 80px',
      backgroundColor: '#0a0a0a',
      color: '#f0f0f0',
      fontFamily: 'Pretendard',
    },
    [
      element({ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }, withoutEmoji(SITE.title)),
      element(
        {
          fontSize: titleSize(heading),
          fontWeight: 700,
          lineHeight: 1.28,
          letterSpacing: '-0.035em',
          wordBreak: 'keep-all',
        },
        heading,
      ),
      element(
        {
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 28,
          borderTop: '1px solid #2e2e2e',
          fontSize: 26,
          color: '#a1a1a1',
        },
        [element({}, footer), element({}, SITE.url.replace('https://', ''))],
      ),
    ],
  );
  const svg = await satori(tree as Parameters<typeof satori>[0], { width: WIDTH, height: HEIGHT, fonts });
  return sharp(Buffer.from(svg)).png().toBuffer();
};
