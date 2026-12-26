import { CHAPTER_LIST } from './chapters';

export const SITE = {
  name: 'Messi Legacy V3',
  shortName: 'Messi Legacy',
  tagline: 'An immersive 3D football universe in four chapters.',
  description:
    'A continuous 3D exhibition tracing Lionel Messi’s Argentina, Barcelona, Paris and Inter Miami worlds through verified photographs, silent archive footage and career records.',
  url: 'https://messi-main.vercel.app/',
  creator: {
    name: 'Siyad',
    url: 'https://siiyad.vercel.app/',
  },
  lastVerified: '27 December 2026',
} as const;

export const NAV_ITEMS = CHAPTER_LIST.map((chapter) => ({
  to: chapter.route,
  label: chapter.navLabel,
  chapter: chapter.id,
}));

export const FOOTER_LINKS = {
  chapters: NAV_ITEMS,
  reference: [
    { to: '/credits', label: 'Credits & sources' },
    { to: '/credits#licences', label: 'Image licences' },
    { to: '/credits#method', label: 'Editorial method' },
  ],
} as const;
