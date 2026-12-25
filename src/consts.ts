export const SITE = {
  url: 'https://taetaetae.github.io',
  title: '꿈꾸는 태태태의 공간',
  shortTitle: '태태태',
  description: '소프트웨어 개발자 태태태가 기술과 일, 그리고 성장에 대해 기록하는 공간',
  author: '태태태',
  authorUrl: 'https://taetaetae.github.io/resume',
  role: 'Software development engineer',
  avatar: '/images/profile.png',
  since: 2016,
  locale: 'ko_KR',
};

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/taetaetae' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/taetaetae' },
  { label: 'Instagram', href: 'https://www.instagram.com/_taetaetae' },
  { label: 'Facebook', href: 'https://www.facebook.com/taetaetae0' },
  { label: 'Email', href: 'mailto:taetaetae_@naver.com' },
  { label: 'RSS', href: '/index.xml' },
];

export const PROFILE_URLS = SOCIALS.map(({ href }) => href).filter((href) => href.startsWith('https://'));

export const INTRO_LINK_LABELS = ['LinkedIn', 'Email', 'RSS'];

export const ADSENSE = {
  client: 'ca-pub-5788330009690816',
  slot: '9180895229',
};

export const VERIFICATION = {
  google: '',
  naver: '',
};

export const ANALYTICS = {
  gaMeasurementId: 'G-KNFKR4H7KG',
};

export const COMMENTS = {
  repo: 'taetaetae/blog-comment',
  issueTerm: 'pathname',
  label: 'Comment',
};

export const HOME_POST_COUNT = 12;
