import { CHAPTER_LIST } from './chapters';

export const SITE = {
  name: 'Messi Legacy V2',
  shortName: 'Messi Legacy',
  tagline: 'A documentary exhibition in four chapters.',
  description:
    'An editorial, interactive exhibition tracing Lionel Messi’s Argentina, Barcelona, Paris and Miami chapters through verified photographs, footage and career records.',
  url: 'https://siiyad-messi.vercel.app/',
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
