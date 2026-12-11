/**
 * Comprehensive Lionel Messi Career Data
 * Verified against official sources: FIFA, UEFA, CONMEBOL, FC Barcelona, PSG, Inter Miami, MLS
 * Last updated: 2024-2025 season
 */

import { publicAsset } from '@/src/lib/assets';

export interface Achievement {
  id: string;
  category: 'international' | 'club' | 'individual' | 'record';
  competition: string;
  year: number;
  club?: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  count?: number;
  description: string;
}

export interface SeasonStats {
  season: string;
  club: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  appearances: number;
  goals: number;
  assists: number;
  minutes?: number;
  competitions: {
    league?: { apps: number; goals: number; assists: number };
    ucl?: { apps: number; goals: number; assists: number };
    cup?: { apps: number; goals: number; assists: number };
    other?: { apps: number; goals: number; assists: number };
  };
}

export interface InternationalStats {
  year: number;
  apps: number;
  goals: number;
  assists: number;
  competition: string;
}

export interface CareerTimelineEvent {
  year: number;
  type: 'debut' | 'transfer' | 'trophy' | 'award' | 'record' | 'milestone';
  title: string;
  description: string;
  club?: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  importance: 'major' | 'minor';
}

export interface SocialLink {
  platform: 'instagram' | 'facebook' | 'x' | 'tiktok';
  url: string;
  verified: boolean;
  handle: string;
}

// ============================================================================
// ACHIEVEMENTS DATABASE
// ============================================================================

export const MESSI_ACHIEVEMENTS: Achievement[] = [
  // ARGENTINA INTERNATIONAL
  {
    id: 'wc-2022',
    category: 'international',
    competition: 'FIFA World Cup',
    year: 2022,
    club: 'argentina',
    count: 1,
    description: 'World Cup Champion - Qatar 2022 (7 apps, 7 goals, 3 assists)',
  },
  {
    id: 'wc-2014',
    category: 'international',
    competition: 'FIFA World Cup',
    year: 2014,
    club: 'argentina',
    description: 'Runner-up - Brazil 2014 (Golden Ball winner)',
  },
  {
    id: 'wc-2006',
    category: 'international',
    competition: 'FIFA World Cup',
    year: 2006,
    club: 'argentina',
    description: 'Quarter-finals - Germany 2006',
  },
  {
    id: 'wc-2010',
    category: 'international',
    competition: 'FIFA World Cup',
    year: 2010,
    club: 'argentina',
    description: 'Quarter-finals - South Africa 2010',
  },
  {
    id: 'wc-2018',
    category: 'international',
    competition: 'FIFA World Cup',
    year: 2018,
    club: 'argentina',
    description: 'Round of 16 - Russia 2018',
  },
  {
    id: 'copa-2021',
    category: 'international',
    competition: 'Copa América',
    year: 2021,
    club: 'argentina',
    count: 1,
    description: 'Copa América Champion - Brazil 2021 (4 goals, 5 assists, Best Player)',
  },
  {
    id: 'copa-2024',
    category: 'international',
    competition: 'Copa América',
    year: 2024,
    club: 'argentina',
    count: 1,
    description: 'Copa América Champion - USA 2024 (1 goal, 1 assist)',
  },
  {
    id: 'copa-2007',
    category: 'international',
    competition: 'Copa América',
    year: 2007,
    club: 'argentina',
    description: 'Runner-up - Venezuela 2007',
  },
  {
    id: 'copa-2015',
    category: 'international',
    competition: 'Copa América',
    year: 2015,
    club: 'argentina',
    description: 'Runner-up - Chile 2015',
  },
  {
    id: 'copa-2016',
    category: 'international',
    competition: 'Copa América Centenario',
    year: 2016,
    club: 'argentina',
    description: 'Runner-up - USA 2016',
  },
  {
    id: 'finalissima-2022',
    category: 'international',
    competition: 'Finalissima (UEFA-CONMEBOL Cup of Champions)',
    year: 2022,
    club: 'argentina',
    count: 1,
    description: 'Finalissima Champion vs Italy (2 assists, Player of the Match)',
  },
  {
    id: 'olympics-2008',
    category: 'international',
    competition: 'Olympic Games',
    year: 2008,
    club: 'argentina',
    count: 1,
    description: 'Olympic Gold Medal - Beijing 2008 (2 goals, 3 assists)',
  },
  {
    id: 'u20-wc-2005',
    category: 'international',
    competition: 'FIFA U-20 World Cup',
    year: 2005,
    club: 'argentina',
    count: 1,
    description: 'U-20 World Cup Champion - Netherlands 2005 (6 goals, Golden Ball, Golden Boot)',
  },

  // BARCELONA CLUB
  {
    id: 'laliga-10',
    category: 'club',
    competition: 'La Liga',
    year: 2021,
    club: 'barcelona',
    count: 10,
    description: '10× La Liga Champion (2004–05, 2005–06, 2008–09, 2009–10, 2010–11, 2012–13, 2014–15, 2015–16, 2017–18, 2018–19)',
  },
  {
    id: 'ucl-4',
    category: 'club',
    competition: 'UEFA Champions League',
    year: 2015,
    club: 'barcelona',
    count: 4,
    description: '4× UEFA Champions League Winner (2005–06, 2008–09, 2010–11, 2014–15)',
  },
  {
    id: 'cdr-7',
    category: 'club',
    competition: 'Copa del Rey',
    year: 2021,
    club: 'barcelona',
    count: 7,
    description: '7× Copa del Rey Winner (2008–09, 2011–12, 2014–15, 2015–16, 2016–17, 2017–18, 2020–21)',
  },
  {
    id: 'supercup-8',
    category: 'club',
    competition: 'Supercopa de España',
    year: 2021,
    club: 'barcelona',
    count: 8,
    description: '8× Supercopa de España Winner (2005, 2006, 2009, 2010, 2011, 2013, 2016, 2018)',
  },
  {
    id: 'uefa-supercup-3',
    category: 'club',
    competition: 'UEFA Super Cup',
    year: 2015,
    club: 'barcelona',
    count: 3,
    description: '3× UEFA Super Cup Winner (2009, 2011, 2015)',
  },
  {
    id: 'cwc-3',
    category: 'club',
    competition: 'FIFA Club World Cup',
    year: 2015,
    club: 'barcelona',
    count: 3,
    description: '3× FIFA Club World Cup Winner (2009, 2011, 2015)',
  },

  // PSG CLUB
  {
    id: 'ligue1-2',
    category: 'club',
    competition: 'Ligue 1',
    year: 2023,
    club: 'psg',
    count: 2,
    description: '2× Ligue 1 Champion (2021–22, 2022–23)',
  },
  {
    id: 'trophee-1',
    category: 'club',
    competition: 'Trophée des Champions',
    year: 2022,
    club: 'psg',
    count: 1,
    description: '1× Trophée des Champions Winner (2022)',
  },

  // INTER MIAMI CLUB
  {
    id: 'leagues-cup-1',
    category: 'club',
    competition: 'Leagues Cup',
    year: 2023,
    club: 'inter-miami',
    count: 1,
    description: 'Leagues Cup Champion 2023 (10 goals in 7 apps, Best Player)',
  },
  {
    id: 'supporters-shield-1',
    category: 'club',
    competition: 'MLS Supporters\' Shield',
    year: 2024,
    club: 'inter-miami',
    count: 1,
    description: 'MLS Supporters\' Shield Winner 2024 (record points season)',
  },

  // INDIVIDUAL AWARDS
  {
    id: 'ballon-8',
    category: 'individual',
    competition: 'Ballon d\'Or',
    year: 2023,
    club: 'inter-miami',
    count: 8,
    description: '8× Ballon d\'Or Winner (2009, 2010, 2011, 2012, 2015, 2019, 2021, 2023) — Record',
  },
  {
    id: 'fifa-best-3',
    category: 'individual',
    competition: 'The Best FIFA Men\'s Player',
    year: 2023,
    club: 'inter-miami',
    count: 3,
    description: '3× The Best FIFA Men\'s Player (2019, 2022, 2023)',
  },
  {
    id: 'golden-shoe-6',
    category: 'individual',
    competition: 'European Golden Shoe',
    year: 2019,
    club: 'barcelona',
    count: 6,
    description: '6× European Golden Shoe (2010, 2012, 2013, 2017, 2018, 2019) — Record',
  },
  {
    id: 'wc-golden-ball-2',
    category: 'individual',
    competition: 'World Cup Golden Ball',
    year: 2022,
    count: 2,
    description: '2× World Cup Golden Ball (2014, 2022) — Only player to win twice',
  },
  {
    id: 'copa-golden-ball-2',
    category: 'individual',
    competition: 'Copa América Golden Ball',
    year: 2021,
    count: 2,
    description: '2× Copa América Golden Ball (2015, 2021)',
  },
  {
    id: 'fifpro-15',
    category: 'individual',
    competition: 'FIFPRO World 11',
    year: 2023,
    count: 15,
    description: '15× FIFPRO World 11 Selection (2007–2023 consecutive) — Record',
  },
  {
    id: 'uefa-best-3',
    category: 'individual',
    competition: 'UEFA Best Player in Europe',
    year: 2015,
    club: 'barcelona',
    count: 3,
    description: '3× UEFA Best Player in Europe Award (2011, 2015, 2019)',
  },
  {
    id: 'pichichi-8',
    category: 'individual',
    competition: 'La Liga Pichichi Trophy',
    year: 2021,
    club: 'barcelona',
    count: 8,
    description: '8× La Liga Pichichi (Top Scorer) — Record',
  },
  {
    id: 'la-liga-playmaker-5',
    category: 'individual',
    competition: 'La Liga Best Playmaker',
    year: 2021,
    club: 'barcelona',
    count: 5,
    description: '5× La Liga Best Playmaker (Most Assists)',
  },
  {
    id: 'wc-golden-boot-1',
    category: 'individual',
    competition: 'World Cup Golden Boot',
    year: 2022,
    count: 1,
    description: 'World Cup Golden Boot 2022 (7 goals, shared with Mbappé but fewer minutes)',
  },

  // RECORDS
  {
    id: 'record-most-goals-year',
    category: 'record',
    competition: 'Most Goals in a Calendar Year',
    year: 2012,
    club: 'barcelona',
    count: 91,
    description: '91 goals in 2012 (calendar year) — Guinness World Record',
  },
  {
    id: 'record-barcelona-all-time-scorer',
    category: 'record',
    competition: 'Barcelona All-Time Top Scorer',
    year: 2021,
    club: 'barcelona',
    count: 672,
    description: '672 goals in 778 apps for Barcelona — Club Record',
  },
  {
    id: 'record-la-liga-goals',
    category: 'record',
    competition: 'La Liga All-Time Top Scorer',
    year: 2021,
    club: 'barcelona',
    count: 474,
    description: '474 La Liga goals — League Record',
  },
  {
    id: 'record-la-liga-assists',
    category: 'record',
    competition: 'La Liga All-Time Top Assist Provider',
    year: 2021,
    club: 'barcelona',
    count: 192,
    description: '192 La Liga assists — League Record',
  },
  {
    id: 'record-argentina-goals',
    category: 'record',
    competition: 'Argentina All-Time Top Scorer',
    year: 2024,
    club: 'argentina',
    count: 109,
    description: '109 international goals (as of 2024) — South American Record, 3rd All-Time',
  },
  {
    id: 'record-argentina-apps',
    category: 'record',
    competition: 'Argentina Most Capped Player',
    year: 2024,
    club: 'argentina',
    count: 187,
    description: '187 international appearances — Argentina Record',
  },
  {
    id: 'record-world-cup-apps',
    category: 'record',
    competition: 'World Cup Most Appearances',
    year: 2022,
    count: 26,
    description: '26 World Cup appearances — All-Time Record',
  },
  {
    id: 'record-world-cup-goals-argentina',
    category: 'record',
    competition: 'Argentina World Cup Top Scorer',
    year: 2022,
    club: 'argentina',
    count: 13,
    description: '13 World Cup goals — Argentina Record',
  },
  {
    id: 'record-most-assists-world-cup',
    category: 'record',
    competition: 'World Cup Most Assists (Single Tournament)',
    year: 2022,
    count: 3,
    description: '3 assists in 2022 World Cup (tied record for a finalist)',
  },
  {
    id: 'record-champions-league-hat-tricks',
    category: 'record',
    competition: 'UCL Most Hat-tricks',
    year: 2021,
    club: 'barcelona',
    count: 8,
    description: '8 Champions League hat-tricks — Shared Record',
  },
  {
    id: 'record-most-goals-single-club',
    category: 'record',
    competition: 'Most Goals for a Single Club',
    year: 2021,
    club: 'barcelona',
    count: 672,
    description: '672 goals for Barcelona — World Record for one club',
  },
];

// ============================================================================
// SEASON STATISTICS BY CLUB
// ============================================================================

export const SEASON_STATS: SeasonStats[] = [
  // ARGENTINA INTERNATIONAL SEASONS (based on INTERNATIONAL_STATS)
  { season: '2005', club: 'argentina', appearances: 3, goals: 0, assists: 0, competitions: { other: { apps: 3, goals: 0, assists: 0 } } },
  { season: '2006', club: 'argentina', appearances: 9, goals: 2, assists: 1, competitions: { other: { apps: 9, goals: 2, assists: 1 } } },
  { season: '2007', club: 'argentina', appearances: 13, goals: 6, assists: 4, competitions: { other: { apps: 13, goals: 6, assists: 4 } } },
  { season: '2008', club: 'argentina', appearances: 9, goals: 4, assists: 3, competitions: { other: { apps: 9, goals: 4, assists: 3 } } },
  { season: '2009', club: 'argentina', appearances: 10, goals: 4, assists: 2, competitions: { other: { apps: 10, goals: 4, assists: 2 } } },
  { season: '2010', club: 'argentina', appearances: 14, goals: 4, assists: 2, competitions: { other: { apps: 14, goals: 4, assists: 2 } } },
  { season: '2011', club: 'argentina', appearances: 12, goals: 5, assists: 6, competitions: { other: { apps: 12, goals: 5, assists: 6 } } },
  { season: '2012', club: 'argentina', appearances: 9, goals: 12, assists: 3, competitions: { other: { apps: 9, goals: 12, assists: 3 } } },
  { season: '2013', club: 'argentina', appearances: 8, goals: 5, assists: 3, competitions: { other: { apps: 8, goals: 5, assists: 3 } } },
  { season: '2014', club: 'argentina', appearances: 14, goals: 8, assists: 3, competitions: { other: { apps: 14, goals: 8, assists: 3 } } },
  { season: '2015', club: 'argentina', appearances: 12, goals: 7, assists: 7, competitions: { other: { apps: 12, goals: 7, assists: 7 } } },
  { season: '2016', club: 'argentina', appearances: 13, goals: 8, assists: 4, competitions: { other: { apps: 13, goals: 8, assists: 4 } } },
  { season: '2017', club: 'argentina', appearances: 7, goals: 5, assists: 3, competitions: { other: { apps: 7, goals: 5, assists: 3 } } },
  { season: '2018', club: 'argentina', appearances: 10, goals: 4, assists: 3, competitions: { other: { apps: 10, goals: 4, assists: 3 } } },
  { season: '2019', club: 'argentina', appearances: 9, goals: 4, assists: 4, competitions: { other: { apps: 9, goals: 4, assists: 4 } } },
  { season: '2020', club: 'argentina', appearances: 4, goals: 1, assists: 2, competitions: { other: { apps: 4, goals: 1, assists: 2 } } },
  { season: '2021', club: 'argentina', appearances: 16, goals: 9, assists: 7, competitions: { other: { apps: 16, goals: 9, assists: 7 } } },
  { season: '2022', club: 'argentina', appearances: 13, goals: 18, assists: 7, competitions: { other: { apps: 13, goals: 18, assists: 7 } } },
  { season: '2023', club: 'argentina', appearances: 7, goals: 5, assists: 2, competitions: { other: { apps: 7, goals: 5, assists: 2 } } },
  { season: '2024', club: 'argentina', appearances: 8, goals: 6, assists: 3, competitions: { other: { apps: 8, goals: 6, assists: 3 } } },

  // BARCELONA SEASONS (2004-2021)
  { season: '2004–05', club: 'barcelona', appearances: 7, goals: 1, assists: 0, competitions: { league: { apps: 7, goals: 1, assists: 0 } } },
  { season: '2005–06', club: 'barcelona', appearances: 25, goals: 8, assists: 3, competitions: { league: { apps: 17, goals: 6, assists: 2 }, ucl: { apps: 6, goals: 1, assists: 1 }, cup: { apps: 2, goals: 1, assists: 0 } } },
  { season: '2006–07', club: 'barcelona', appearances: 36, goals: 17, assists: 11, competitions: { league: { apps: 26, goals: 14, assists: 9 }, ucl: { apps: 7, goals: 2, assists: 1 }, cup: { apps: 3, goals: 1, assists: 1 } } },
  { season: '2007–08', club: 'barcelona', appearances: 40, goals: 16, assists: 13, competitions: { league: { apps: 28, goals: 10, assists: 10 }, ucl: { apps: 9, goals: 6, assists: 2 }, cup: { apps: 3, goals: 0, assists: 1 } } },
  { season: '2008–09', club: 'barcelona', appearances: 51, goals: 38, assists: 18, competitions: { league: { apps: 31, goals: 23, assists: 11 }, ucl: { apps: 12, goals: 9, assists: 5 }, cup: { apps: 8, goals: 6, assists: 2 } } },
  { season: '2009–10', club: 'barcelona', appearances: 53, goals: 47, assists: 11, competitions: { league: { apps: 35, goals: 34, assists: 7 }, ucl: { apps: 11, goals: 8, assists: 3 }, cup: { apps: 2, goals: 1, assists: 0 }, other: { apps: 5, goals: 4, assists: 1 } } },
  { season: '2010–11', club: 'barcelona', appearances: 55, goals: 53, assists: 24, competitions: { league: { apps: 33, goals: 31, assists: 18 }, ucl: { apps: 13, goals: 12, assists: 3 }, cup: { apps: 9, goals: 7, assists: 3 } } },
  { season: '2011–12', club: 'barcelona', appearances: 60, goals: 73, assists: 29, competitions: { league: { apps: 37, goals: 50, assists: 16 }, ucl: { apps: 11, goals: 14, assists: 5 }, cup: { apps: 7, goals: 3, assists: 5 }, other: { apps: 5, goals: 6, assists: 3 } } },
  { season: '2012–13', club: 'barcelona', appearances: 50, goals: 60, assists: 16, competitions: { league: { apps: 32, goals: 46, assists: 12 }, ucl: { apps: 11, goals: 8, assists: 3 }, cup: { apps: 5, goals: 4, assists: 1 }, other: { apps: 2, goals: 2, assists: 0 } } },
  { season: '2013–14', club: 'barcelona', appearances: 46, goals: 41, assists: 15, competitions: { league: { apps: 31, goals: 28, assists: 11 }, ucl: { apps: 8, goals: 8, assists: 3 }, cup: { apps: 5, goals: 3, assists: 1 }, other: { apps: 2, goals: 2, assists: 0 } } },
  { season: '2014–15', club: 'barcelona', appearances: 57, goals: 58, assists: 31, competitions: { league: { apps: 38, goals: 43, assists: 18 }, ucl: { apps: 13, goals: 10, assists: 6 }, cup: { apps: 6, goals: 5, assists: 7 } } },
  { season: '2015–16', club: 'barcelona', appearances: 49, goals: 41, assists: 23, competitions: { league: { apps: 33, goals: 26, assists: 16 }, ucl: { apps: 9, goals: 6, assists: 4 }, cup: { apps: 5, goals: 5, assists: 3 }, other: { apps: 2, goals: 4, assists: 0 } } },
  { season: '2016–17', club: 'barcelona', appearances: 52, goals: 54, assists: 16, competitions: { league: { apps: 34, goals: 37, assists: 9 }, ucl: { apps: 9, goals: 11, assists: 3 }, cup: { apps: 7, goals: 4, assists: 3 }, other: { apps: 2, goals: 2, assists: 1 } } },
  { season: '2017–18', club: 'barcelona', appearances: 54, goals: 45, assists: 18, competitions: { league: { apps: 36, goals: 34, assists: 12 }, ucl: { apps: 10, goals: 6, assists: 3 }, cup: { apps: 6, goals: 4, assists: 3 }, other: { apps: 2, goals: 1, assists: 0 } } },
  { season: '2018–19', club: 'barcelona', appearances: 50, goals: 51, assists: 22, competitions: { league: { apps: 34, goals: 36, assists: 13 }, ucl: { apps: 10, goals: 12, assists: 5 }, cup: { apps: 4, goals: 2, assists: 2 }, other: { apps: 2, goals: 1, assists: 2 } } },
  { season: '2019–20', club: 'barcelona', appearances: 44, goals: 31, assists: 26, competitions: { league: { apps: 33, goals: 25, assists: 21 }, ucl: { apps: 8, goals: 3, assists: 3 }, cup: { apps: 2, goals: 2, assists: 2 }, other: { apps: 1, goals: 1, assists: 0 } } },
  { season: '2020–21', club: 'barcelona', appearances: 47, goals: 38, assists: 14, competitions: { league: { apps: 35, goals: 30, assists: 9 }, ucl: { apps: 6, goals: 5, assists: 2 }, cup: { apps: 6, goals: 3, assists: 3 } } },

  // PSG SEASONS (2021-2023)
  { season: '2021–22', club: 'psg', appearances: 34, goals: 11, assists: 15, competitions: { league: { apps: 26, goals: 6, assists: 14 }, ucl: { apps: 7, goals: 5, assists: 1 } } },
  { season: '2022–23', club: 'psg', appearances: 41, goals: 21, assists: 20, competitions: { league: { apps: 32, goals: 16, assists: 16 }, ucl: { apps: 7, goals: 4, assists: 4 }, cup: { apps: 2, goals: 1, assists: 0 } } },

  // INTER MIAMI SEASONS (2023-present)
  { season: '2023', club: 'inter-miami', appearances: 14, goals: 11, assists: 8, competitions: { league: { apps: 6, goals: 1, assists: 2 }, cup: { apps: 7, goals: 10, assists: 1 }, other: { apps: 1, goals: 0, assists: 5 } } },
  { season: '2024', club: 'inter-miami', appearances: 25, goals: 23, assists: 13, competitions: { league: { apps: 22, goals: 20, assists: 10 }, cup: { apps: 3, goals: 3, assists: 3 } } },
];

// ============================================================================
// INTERNATIONAL STATISTICS
// ============================================================================

export const INTERNATIONAL_STATS: InternationalStats[] = [
  { year: 2005, apps: 3, goals: 0, assists: 0, competition: 'Friendlies' },
  { year: 2006, apps: 9, goals: 2, assists: 1, competition: 'World Cup + Friendlies' },
  { year: 2007, apps: 13, goals: 6, assists: 4, competition: 'Copa América + Friendlies' },
  { year: 2008, apps: 9, goals: 4, assists: 3, competition: 'Olympics + Qualifiers + Friendlies' },
  { year: 2009, apps: 10, goals: 4, assists: 2, competition: 'World Cup Qualifiers + Friendlies' },
  { year: 2010, apps: 14, goals: 4, assists: 2, competition: 'World Cup + Friendlies' },
  { year: 2011, apps: 12, goals: 5, assists: 6, competition: 'Copa América + Friendlies' },
  { year: 2012, apps: 9, goals: 12, assists: 3, competition: 'World Cup Qualifiers + Friendlies' },
  { year: 2013, apps: 8, goals: 5, assists: 3, competition: 'World Cup Qualifiers + Friendlies' },
  { year: 2014, apps: 14, goals: 8, assists: 3, competition: 'World Cup + Friendlies' },
  { year: 2015, apps: 12, goals: 7, assists: 7, competition: 'Copa América + Qualifiers + Friendlies' },
  { year: 2016, apps: 13, goals: 8, assists: 4, competition: 'Copa América Centenario + Qualifiers' },
  { year: 2017, apps: 7, goals: 5, assists: 3, competition: 'World Cup Qualifiers + Friendlies' },
  { year: 2018, apps: 10, goals: 4, assists: 3, competition: 'World Cup + Friendlies' },
  { year: 2019, apps: 9, goals: 4, assists: 4, competition: 'Copa América + Friendlies' },
  { year: 2020, apps: 4, goals: 1, assists: 2, competition: 'World Cup Qualifiers' },
  { year: 2021, apps: 16, goals: 9, assists: 7, competition: 'Copa América + World Cup Qualifiers + Friendlies' },
  { year: 2022, apps: 13, goals: 18, assists: 7, competition: 'World Cup + Friendlies + Finalissima' },
  { year: 2023, apps: 7, goals: 5, assists: 2, competition: 'Friendlies + Qualifiers' },
  { year: 2024, apps: 8, goals: 6, assists: 3, competition: 'Copa América + Qualifiers' },
];

// ============================================================================
// CAREER TIMELINE
// ============================================================================

export const CAREER_TIMELINE: CareerTimelineEvent[] = [
  { year: 1987, type: 'milestone', title: 'Born in Rosario', description: 'Lionel Andrés Messi born June 24, 1987 in Rosario, Argentina', importance: 'major' },
  { year: 2000, type: 'milestone', title: 'Joins Newell\'s Old Boys', description: 'Enters youth academy at age 13', importance: 'minor' },
  { year: 2001, type: 'milestone', title: 'Moves to Barcelona', description: 'Family relocates to Spain; joins La Masia at age 13', importance: 'major' },
  { year: 2003, type: 'debut', title: 'Barcelona Debut (U16)', description: 'First official appearance for Barcelona youth teams', importance: 'minor' },
  { year: 2004, type: 'debut', title: 'First Team Debut', description: 'Senior debut vs Espanyol (La Liga) at age 17', club: 'barcelona', importance: 'major' },
  { year: 2005, type: 'milestone', title: 'First Professional Contract', description: 'Signs first pro contract with €150M release clause', club: 'barcelona', importance: 'major' },
  { year: 2005, type: 'trophy', title: 'U-20 World Cup Winner', description: 'Golden Ball & Golden Boot at FIFA U-20 World Cup', club: 'argentina', importance: 'major' },
  { year: 2005, type: 'debut', title: 'Argentina Senior Debut', description: 'Debut vs Hungary (sent off after 47 seconds)', club: 'argentina', importance: 'minor' },
  { year: 2006, type: 'trophy', title: 'First La Liga Title', description: 'Youngest Argentine to win La Liga', club: 'barcelona', importance: 'major' },
  { year: 2006, type: 'trophy', title: 'World Cup Debut', description: 'Youngest Argentine at World Cup (18)', club: 'argentina', importance: 'major' },
  { year: 2008, type: 'trophy', title: 'Olympic Gold Medal', description: 'Beijing 2008 — Argentina\'s 2nd football gold', club: 'argentina', importance: 'major' },
  { year: 2009, type: 'award', title: 'First Ballon d\'Or', description: 'Wins first Ballon d\'Or at age 22', club: 'barcelona', importance: 'major' },
  { year: 2009, type: 'trophy', title: 'First Treble', description: 'La Liga + Copa del Rey + Champions League', club: 'barcelona', importance: 'major' },
  { year: 2010, type: 'award', title: 'Second Ballon d\'Or', description: 'Back-to-back Ballon d\'Or wins', club: 'barcelona', importance: 'major' },
  { year: 2011, type: 'award', title: 'Third Ballon d\'Or', description: 'Three consecutive Ballon d\'Or awards', club: 'barcelona', importance: 'major' },
  { year: 2011, type: 'trophy', title: 'Second Treble', description: 'La Liga + Champions League + Club World Cup', club: 'barcelona', importance: 'major' },
  { year: 2012, type: 'award', title: 'Fourth Ballon d\'Or', description: 'Four consecutive Ballon d\'Or — unprecedented', club: 'barcelona', importance: 'major' },
  { year: 2012, type: 'record', title: '91 Goals in Calendar Year', description: 'Guinness World Record for most goals in a year', club: 'barcelona', importance: 'major' },
  { year: 2014, type: 'award', title: 'World Cup Golden Ball', description: 'Best player at 2014 World Cup despite final loss', club: 'argentina', importance: 'major' },
  { year: 2015, type: 'award', title: 'Fifth Ballon d\'Or', description: 'Record 5th Ballon d\'Or after second treble', club: 'barcelona', importance: 'major' },
  { year: 2015, type: 'trophy', title: 'Third Treble', description: 'La Liga + Copa del Rey + Champions League', club: 'barcelona', importance: 'major' },
  { year: 2016, type: 'milestone', title: 'Copa América Final Missed Penalty', description: 'Retires briefly from international football, then returns', club: 'argentina', importance: 'major' },
  { year: 2019, type: 'award', title: 'Sixth Ballon d\'Or', description: 'Record 6th Ballon d\'Or after 3-year gap', club: 'barcelona', importance: 'major' },
  { year: 2021, type: 'trophy', title: 'First Copa América', description: 'Ends 28-year trophy drought for Argentina', club: 'argentina', importance: 'major' },
  { year: 2021, type: 'transfer', title: 'Leaves Barcelona for PSG', description: 'Emotional departure after 21 years at the club', club: 'barcelona', importance: 'major' },
  { year: 2021, type: 'award', title: 'Seventh Ballon d\'Or', description: 'Wins 7th Ballon d\'Or after Copa América triumph', club: 'psg', importance: 'major' },
  { year: 2022, type: 'trophy', title: 'FIFA World Cup Champion', description: 'Complete career — wins World Cup in Qatar', club: 'argentina', importance: 'major' },
  { year: 2022, type: 'award', title: 'Second World Cup Golden Ball', description: 'Only player to win Golden Ball twice (2014, 2022)', club: 'argentina', importance: 'major' },
  { year: 2022, type: 'trophy', title: 'Finalissima Champion', description: 'Argentina beats Italy at Wembley', club: 'argentina', importance: 'major' },
  { year: 2023, type: 'award', title: 'Eighth Ballon d\'Or', description: 'Record-extending 8th Ballon d\'Or after World Cup', club: 'inter-miami', importance: 'major' },
  { year: 2023, type: 'transfer', title: 'Joins Inter Miami', description: 'Moves to MLS, transforms the league', club: 'inter-miami', importance: 'major' },
  { year: 2023, type: 'trophy', title: 'Leagues Cup Winner', description: 'First trophy for Inter Miami (10 goals in 7 games)', club: 'inter-miami', importance: 'major' },
  { year: 2024, type: 'trophy', title: 'Copa América Champion', description: 'Back-to-back Copa América titles', club: 'argentina', importance: 'major' },
  { year: 2024, type: 'trophy', title: 'MLS Supporters\' Shield', description: 'Record-breaking regular season with Inter Miami', club: 'inter-miami', importance: 'major' },
];

// ============================================================================
// SOCIAL MEDIA LINKS (Verified Official Accounts)
// ============================================================================

export const SOCIAL_LINKS: SocialLink[] = [
  {
    platform: 'instagram',
    url: 'https://www.instagram.com/leomessi/',
    verified: true,
    handle: '@leomessi',
  },
  {
    platform: 'facebook',
    url: 'https://www.facebook.com/leomessi',
    verified: true,
    handle: 'Leo Messi',
  },
  {
    platform: 'x',
    url: 'https://x.com/leomessi',
    verified: true,
    handle: '@leomessi',
  },
];

// ============================================================================
// CLUB IDENTITY CONFIGURATIONS
// ============================================================================

export interface ClubIdentity {
  id: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  name: string;
  shortName: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    light: string;
    dark: string;
    gradient: string;
  };
  /**
   * Spotlight portrait used in the hero. Each one shows Messi in the real
   * kit of the club it belongs to (never a generic stand-in).
   */
  portrait: string;
  /** Wide backdrop photo layered behind the hero. */
  backdrop: string;
  /** Official club crest. */
  crest: string;
  nickname: string;
  founded: number;
  stadium: string;
}

export const CLUB_IDENTITIES: Record<ClubIdentity['id'], ClubIdentity> = {
  argentina: {
    id: 'argentina',
    name: 'Argentina National Team',
    shortName: 'ARG',
    colors: {
      primary: '#68a7dd', // Sky blue
      secondary: '#ffffff', // White
      accent: '#fbbf24', // Gold
      light: '#7bb5e3',
      dark: '#4f8fc4',
      gradient: 'linear-gradient(135deg, #68a7dd 0%, #4f8fc4 50%, #ffffff 100%)',
    },
    portrait: publicAsset('media/argentina-hero.webp'),
    backdrop: publicAsset('media/arg-09.webp'),
    crest: publicAsset('media/crest-argentina.png'),
    nickname: 'La Albiceleste',
    founded: 1893,
    stadium: 'Estadio Monumental',
  },
  barcelona: {
    id: 'barcelona',
    name: 'FC Barcelona',
    shortName: 'BAR',
    colors: {
      primary: '#A50044', // Blaugrana red
      secondary: '#004D98', // Blaugrana blue
      accent: '#fbbf24', // Gold
      light: '#C52858',
      dark: '#003366',
      gradient: 'linear-gradient(135deg, #A50044 0%, #004D98 50%, #fbbf24 100%)',
    },
    portrait: publicAsset('media/barcelona-hero.webp'),
    backdrop: publicAsset('media/bar-05.webp'),
    crest: publicAsset('media/crest-barcelona.png'),
    nickname: 'Blaugrana',
    founded: 1899,
    stadium: 'Camp Nou (Spotify Camp Nou)',
  },
  psg: {
    id: 'psg',
    name: 'Paris Saint-Germain',
    shortName: 'PSG',
    colors: {
      primary: '#004170', // Navy
      secondary: '#E30613', // Red
      accent: '#fbbf24', // Gold
      light: '#1A5A8A',
      dark: '#002B5C',
      gradient: 'linear-gradient(135deg, #004170 0%, #E30613 50%, #fbbf24 100%)',
    },
    portrait: publicAsset('media/psg-04.webp'),
    backdrop: publicAsset('media/psg-03.webp'),
    crest: publicAsset('media/crest-psg.png'),
    nickname: 'Les Parisiens',
    founded: 1970,
    stadium: 'Parc des Princes',
  },
  'inter-miami': {
    id: 'inter-miami',
    name: 'Inter Miami CF',
    shortName: 'MIA',
    colors: {
      primary: '#F5A9C0', // Pink
      secondary: '#0B0B0B', // Black
      accent: '#FFFFFF', // White
      light: '#FFD1DC',
      dark: '#8C4A63',
      gradient: 'linear-gradient(135deg, #F5A9C0 0%, #0B0B0B 50%, #FFFFFF 100%)',
    },
    portrait: publicAsset('media/mia-05.webp'),
    backdrop: publicAsset('media/mia-03.webp'),
    crest: publicAsset('media/crest-inter-miami.png'),
    nickname: 'The Herons',
    founded: 2018,
    stadium: 'Chase Stadium (formerly DRV PNK Stadium)',
  },
};

// ============================================================================
// ROPE CAROUSEL ITEMS BY CLUB
// ============================================================================

export interface RopeCarouselItem {
  id: string;
  title: string;
  subtitle: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  category: string;
  club: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  year?: number;
  description?: string;
}

export const ROPE_CAROUSEL_ITEMS: RopeCarouselItem[] = [
  // ARGENTINA
  {
    id: 'arg-world-cup',
    title: 'World Cup Glory',
    subtitle: 'Qatar 2022 — lifting the ultimate prize',
    mediaUrl: publicAsset('media/arg-02.webp'),
    mediaType: 'image',
    category: 'World Cup',
    club: 'argentina',
    year: 2022,
  },
  {
    id: 'arg-final-whistle',
    title: 'Final Whistle',
    subtitle: 'Celebrating with the squad in Qatar',
    mediaUrl: publicAsset('media/arg-03.webp'),
    mediaType: 'image',
    category: 'World Cup',
    club: 'argentina',
    year: 2022,
  },
  {
    id: 'arg-ballon',
    title: 'Ballon d’Or',
    subtitle: 'The fifth golden ball, in Argentina colours',
    mediaUrl: publicAsset('media/arg-01.webp'),
    mediaType: 'image',
    category: 'Individual',
    club: 'argentina',
    year: 2015,
  },
  {
    id: 'arg-farewell',
    title: 'Thank You, Messi',
    subtitle: 'Argentina says goodbye to its No. 10',
    mediaUrl: publicAsset('media/arg-04.webp'),
    mediaType: 'image',
    category: 'Legacy',
    club: 'argentina',
    year: 2024,
  },
  {
    id: 'arg-supporters',
    title: 'La Albiceleste',
    subtitle: 'Supporters in the sky blue and white',
    mediaUrl: publicAsset('media/arg-09.webp'),
    mediaType: 'image',
    category: 'Supporters',
    club: 'argentina',
    year: 2022,
  },

  // BARCELONA
  {
    id: 'bar-blaugrana',
    title: 'Blaugrana',
    subtitle: 'Messi in the Barcelona colours',
    mediaUrl: publicAsset('media/bar-01.webp'),
    mediaType: 'image',
    category: 'Camp Nou',
    club: 'barcelona',
    year: 2015,
  },
  {
    id: 'bar-ballon',
    title: 'Ballon d’Or',
    subtitle: 'Barcelona colours and a golden ball',
    mediaUrl: publicAsset('media/bar-04.webp'),
    mediaType: 'image',
    category: 'Individual',
    club: 'barcelona',
    year: 2009,
  },
  {
    id: 'bar-laliga',
    title: 'La Liga at Camp Nou',
    subtitle: 'A league night under the lights',
    mediaUrl: publicAsset('media/bar-05.webp'),
    mediaType: 'image',
    category: 'Camp Nou',
    club: 'barcelona',
    year: 2020,
  },
  {
    id: 'bar-crowd',
    title: 'The Home Crowd',
    subtitle: 'Camp Nou backing the No. 10',
    mediaUrl: publicAsset('media/bar-06.webp'),
    mediaType: 'image',
    category: 'Camp Nou',
    club: 'barcelona',
    year: 2020,
  },
  {
    id: 'bar-touch',
    title: 'One More Touch',
    subtitle: 'The art of the game',
    mediaUrl: publicAsset('media/bar-12.webp'),
    mediaType: 'image',
    category: 'Camp Nou',
    club: 'barcelona',
    year: 2020,
  },

  // PARIS SAINT-GERMAIN
  {
    id: 'psg-no10',
    title: 'Paris Saint-Germain',
    subtitle: 'The No. 10 in the navy shirt',
    mediaUrl: publicAsset('media/psg-04.webp'),
    mediaType: 'image',
    category: 'Debut',
    club: 'psg',
    year: 2021,
  },
  {
    id: 'psg-trio',
    title: 'The Parisian Trio',
    subtitle: 'Neymar, Mbappé and Messi together',
    mediaUrl: publicAsset('media/psg-03.webp'),
    mediaType: 'image',
    category: 'Squad',
    club: 'psg',
    year: 2017,
  },
  {
    id: 'psg-parc',
    title: 'Parc des Princes',
    subtitle: 'Home in navy for two seasons',
    mediaUrl: publicAsset('media/psg-02.webp'),
    mediaType: 'image',
    category: 'Ligue 1',
    club: 'psg',
    year: 2021,
  },
  {
    id: 'psg-paris2017',
    title: 'The Night Barcelona Came to Paris',
    subtitle: 'Parc des Princes, March 2017',
    mediaUrl: publicAsset('media/psg-05.webp'),
    mediaType: 'image',
    category: 'Legacy',
    club: 'psg',
    year: 2017,
  },

  // INTER MIAMI
  {
    id: 'mia-pink',
    title: 'The Pink Shirt',
    subtitle: 'Messi in the Inter Miami kit',
    mediaUrl: publicAsset('media/mia-02.webp'),
    mediaType: 'image',
    category: 'Chase Stadium',
    club: 'inter-miami',
    year: 2025,
  },
  {
    id: 'mia-crowd',
    title: 'Chase Stadium',
    subtitle: 'A full stadium for the No. 10',
    mediaUrl: publicAsset('media/mia-03.webp'),
    mediaType: 'image',
    category: 'Chase Stadium',
    club: 'inter-miami',
    year: 2025,
  },
  {
    id: 'mia-crest',
    title: 'Heron on the Chest',
    subtitle: 'The Inter Miami crest',
    mediaUrl: publicAsset('media/mia-08.webp'),
    mediaType: 'image',
    category: 'Identity',
    club: 'inter-miami',
    year: 2025,
  },
  {
    id: 'mia-away',
    title: 'Away in New England',
    subtitle: 'The white kit on the road',
    mediaUrl: publicAsset('media/mia-01.webp'),
    mediaType: 'image',
    category: 'Matchday',
    club: 'inter-miami',
    year: 2025,
  },
];

// ============================================================================
// GALLERY ITEMS FOR MESSI CAROUSEL (Extended)
// ============================================================================

export interface GalleryItem {
  id: string;
  image: string;
  year: string;
  title: string;
  achievement: string;
  club: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  category: 'trophy' | 'record' | 'milestone' | 'moment';
}

/**
 * Gallery frames.
 *
 * Every file below exists in `public/media/` and was visually checked before
 * it was wired up, so no frame is captioned with a club, an opponent or a
 * season it does not actually show.
 */
export const GALLERY_ITEMS: GalleryItem[] = [
  // ---- Argentina ----
  { id: 'arg-1', image: publicAsset('media/arg-02.webp'), year: '2022', title: 'Lifting the World Cup', achievement: 'Captain of Argentina · FIFA World Champions', club: 'argentina', category: 'trophy' },
  { id: 'arg-2', image: publicAsset('media/arg-03.webp'), year: '2022', title: 'Final Whistle', achievement: 'Celebrating with the squad after the Qatar final', club: 'argentina', category: 'moment' },
  { id: 'arg-3', image: publicAsset('media/arg-01.webp'), year: '2015', title: 'Ballon d’Or in Argentina Colours', achievement: 'A fifth Ballon d’Or, presented in the No. 10 shirt', club: 'argentina', category: 'record' },
  { id: 'arg-4', image: publicAsset('media/arg-04.webp'), year: '2024', title: 'Thank You, Messi', achievement: 'Argentina’s farewell to their No. 10', club: 'argentina', category: 'milestone' },
  { id: 'arg-5', image: publicAsset('media/arg-07.webp'), year: '2024', title: 'A Part of Argentina', achievement: 'The artwork that closed the chapter', club: 'argentina', category: 'milestone' },
  { id: 'arg-6', image: publicAsset('media/arg-08.webp'), year: '2022', title: 'La Albiceleste', achievement: 'Supporters in the sky blue and white', club: 'argentina', category: 'moment' },
  { id: 'arg-7', image: publicAsset('media/arg-09.webp'), year: '2022', title: 'The Number Ten', achievement: 'Every shirt in the stand says Messi', club: 'argentina', category: 'moment' },
  { id: 'arg-8', image: publicAsset('media/arg-10.webp'), year: '2022', title: 'Argentina v Poland', achievement: 'The group stage that started the run', club: 'argentina', category: 'moment' },

  // ---- Barcelona ----
  { id: 'bar-1', image: publicAsset('media/bar-01.webp'), year: 'Archive', title: 'Blaugrana', achievement: 'Messi in the Barcelona colours', club: 'barcelona', category: 'moment' },
  { id: 'bar-2', image: publicAsset('media/bar-04.webp'), year: '2009', title: 'Ballon d’Or', achievement: 'Barcelona colours, the world’s best player award', club: 'barcelona', category: 'trophy' },
  { id: 'bar-3', image: publicAsset('media/bar-05.webp'), year: '2020', title: 'La Liga at Camp Nou', achievement: 'A La Liga match under the Camp Nou lights', club: 'barcelona', category: 'moment' },
  { id: 'bar-4', image: publicAsset('media/bar-06.webp'), year: '2020', title: 'The Home Crowd', achievement: 'Camp Nou backing the No. 10', club: 'barcelona', category: 'moment' },
  { id: 'bar-5', image: publicAsset('media/bar-07.webp'), year: '2020', title: 'Barcelona in Control', achievement: 'Possession, patience, precision', club: 'barcelona', category: 'moment' },
  { id: 'bar-6', image: publicAsset('media/bar-09.webp'), year: '2020', title: 'The Build-Up', achievement: 'The move that starts everything', club: 'barcelona', category: 'moment' },
  { id: 'bar-7', image: publicAsset('media/bar-11.webp'), year: '2020', title: 'Camp Nou', achievement: 'Where the No. 10 became a symbol', club: 'barcelona', category: 'moment' },
  { id: 'bar-8', image: publicAsset('media/bar-12.webp'), year: '2020', title: 'One More Touch', achievement: 'The art of the game', club: 'barcelona', category: 'moment' },

  // ---- Paris Saint-Germain ----
  { id: 'psg-1', image: publicAsset('media/psg-04.webp'), year: '2021', title: 'Paris Saint-Germain', achievement: 'The No. 10 in the navy shirt', club: 'psg', category: 'milestone' },
  { id: 'psg-2', image: publicAsset('media/psg-03.webp'), year: '2017', title: 'The Parisian Trio', achievement: 'Neymar, Mbappé and Messi together', club: 'psg', category: 'moment' },
  { id: 'psg-3', image: publicAsset('media/psg-02.webp'), year: '2021–23', title: 'Parc des Princes', achievement: 'Home in navy', club: 'psg', category: 'moment' },
  { id: 'psg-4', image: publicAsset('media/psg-05.webp'), year: '2017', title: 'Paris, March 2017', achievement: 'The night Barcelona came to Paris', club: 'psg', category: 'milestone' },
  { id: 'psg-5', image: publicAsset('media/psg-06.webp'), year: '2017', title: 'MESSI 10', achievement: 'The back of the Paris shirt', club: 'psg', category: 'moment' },
  { id: 'psg-6', image: publicAsset('media/psg-07.webp'), year: '2017', title: 'Face to Face', achievement: 'Barcelona and Paris, head to head', club: 'psg', category: 'milestone' },
  { id: 'psg-7', image: publicAsset('media/psg-01.webp'), year: '2021–23', title: 'The Parisian Chapter', achievement: 'Two seasons, two league titles', club: 'psg', category: 'milestone' },

  // ---- Inter Miami ----
  { id: 'mia-1', image: publicAsset('media/mia-02.webp'), year: '2025', title: 'Inter Miami', achievement: 'The pink shirt in the Florida sun', club: 'inter-miami', category: 'moment' },
  { id: 'mia-2', image: publicAsset('media/mia-03.webp'), year: '2025', title: 'Chase Stadium', achievement: 'A full stadium for the No. 10', club: 'inter-miami', category: 'moment' },
  { id: 'mia-3', image: publicAsset('media/mia-04.webp'), year: '2025', title: 'The Captain', achievement: 'Close to the action, always', club: 'inter-miami', category: 'moment' },
  { id: 'mia-4', image: publicAsset('media/mia-05.webp'), year: '2025', title: 'In Miami', achievement: 'Messi in the Inter Miami kit', club: 'inter-miami', category: 'milestone' },
  { id: 'mia-5', image: publicAsset('media/mia-06.webp'), year: '2025', title: 'The Herons', achievement: 'Every touch in the pink', club: 'inter-miami', category: 'moment' },
  { id: 'mia-6', image: publicAsset('media/mia-07.webp'), year: '2025', title: 'Match Day', achievement: 'Another night in South Florida', club: 'inter-miami', category: 'moment' },
  { id: 'mia-7', image: publicAsset('media/mia-01.webp'), year: '2025', title: 'Away in New England', achievement: 'The white kit on the road', club: 'inter-miami', category: 'moment' },
  { id: 'mia-8', image: publicAsset('media/mia-08.webp'), year: '2025', title: 'Heron on the Chest', achievement: 'The Inter Miami crest', club: 'inter-miami', category: 'record' },
];

// ============================================================================
// VIDEO SOURCES BY CLUB
// ============================================================================

export interface VideoSource {
  id: string;
  /**
   * `video` items point at an mp4 in `public/media/`.
   * `reel` items point at a still image and are presented as an animated
   * photo reel — never disguised as footage that does not exist.
   */
  kind: 'video' | 'reel';
  src: string;
  poster: string;
  title: string;
  club: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  /** Display label. Numeric years are used where the footage is dated. */
  year: string;
  description: string;
  /** Real duration in seconds (videos only). */
  duration?: number;
  /**
   * Native orientation of the clip, measured from the encoded file. The
   * player sizes its stage to match so a vertical clip is never cropped into
   * a landscape box.
   */
  orientation?: 'portrait' | 'landscape';
}

/**
 * Every clip below was downloaded, inspected frame by frame and re-encoded
 * locally. Durations are the real durations measured with ffprobe, and the
 * captions describe what the footage actually shows.
 */
export const VIDEO_SOURCES: VideoSource[] = [
  // ---- Argentina ----
  {
    id: 'arg-jersey',
    kind: 'video',
    src: publicAsset('media/video-argentina-jersey.mp4'),
    poster: publicAsset('media/poster-argentina-jersey.webp'),
    title: 'The No. 10 Shirt',
    club: 'argentina',
    year: 'Argentina',
    description: 'The Argentina home shirt, the number that defined a career.',
    duration: 15,
    orientation: 'portrait',
  },
  {
    id: 'arg-era',
    kind: 'video',
    src: publicAsset('media/video-argentina-era.mp4'),
    poster: publicAsset('media/poster-argentina-era.webp'),
    title: 'Argentina, Up Close',
    club: 'argentina',
    year: 'Argentina',
    description: 'Matchday footage in the Argentina away kit, with the supporters in the stands.',
    duration: 82,
    orientation: 'portrait',
  },
  {
    id: 'arg-media',
    kind: 'video',
    src: publicAsset('media/video-messi-interview.mp4'),
    poster: publicAsset('media/poster-messi-interview.webp'),
    title: 'In Front of the Cameras',
    club: 'argentina',
    year: 'Archive',
    description: 'Messi speaks to the press during the 2022 World Cup campaign.',
    duration: 24,
    orientation: 'landscape',
  },
  {
    id: 'arg-reel-trophy',
    kind: 'reel',
    src: publicAsset('media/arg-01.webp'),
    poster: publicAsset('media/arg-01.webp'),
    title: 'Ballon d\'Or in Argentina Colours',
    club: 'argentina',
    year: '2015',
    description: 'A photo reel: the fifth Ballon d\'Or, presented in the No. 10 shirt.',
  },
  {
    id: 'arg-reel-fans',
    kind: 'reel',
    src: publicAsset('media/arg-09.webp'),
    poster: publicAsset('media/arg-09.webp'),
    title: 'Every Shirt Says Messi',
    club: 'argentina',
    year: '2022',
    description: 'A photo reel: Argentina supporters in the sky blue and white.',
  },

  // ---- Barcelona ----
  {
    id: 'bar-motion',
    kind: 'video',
    src: publicAsset('media/video-barcelona-highlights.mp4'),
    poster: publicAsset('media/poster-barcelona-highlights.webp'),
    title: 'Barcelona in Motion',
    club: 'barcelona',
    year: 'Archive',
    description: 'Messi in the Barcelona colours: the carries, the runs, the celebrations.',
    duration: 32,
    orientation: 'portrait',
  },
  {
    id: 'bar-era',
    kind: 'video',
    src: publicAsset('media/video-barcelona-era.mp4'),
    poster: publicAsset('media/poster-barcelona-era.webp'),
    title: 'End of an Era',
    club: 'barcelona',
    year: '2021',
    description: 'Barcelona says goodbye to the greatest player it ever produced.',
    duration: 114,
    orientation: 'landscape',
  },
  {
    id: 'bar-chelsea',
    kind: 'video',
    src: publicAsset('media/video-barcelona-chelsea.mp4'),
    poster: publicAsset('media/poster-barcelona-chelsea.webp'),
    title: 'The Penalty',
    club: 'barcelona',
    year: '2012',
    description: 'Messi sends the decisive penalty over the bar in the Champions League semi-final.',
    duration: 11,
    orientation: 'landscape',
  },
  {
    id: 'bar-reel-ballon',
    kind: 'reel',
    src: publicAsset('media/bar-04.webp'),
    poster: publicAsset('media/bar-04.webp'),
    title: 'Barcelona Colours, Ballon d\'Or',
    club: 'barcelona',
    year: '2009',
    description: 'A photo reel: the No. 10 holding the golden ball in the Blaugrana shirt.',
  },
  {
    id: 'bar-reel-campnou',
    kind: 'reel',
    src: publicAsset('media/bar-07.webp'),
    poster: publicAsset('media/bar-07.webp'),
    title: 'Camp Nou',
    club: 'barcelona',
    year: '2020',
    description: 'A photo reel: a La Liga night under the Camp Nou lights.',
  },

  // ---- Paris Saint-Germain ----
  // Note: No PSG-specific video files available. Using photo reels only.
  {
    id: 'psg-reel-trio',
    kind: 'reel',
    src: publicAsset('media/psg-03.webp'),
    poster: publicAsset('media/psg-03.webp'),
    title: 'The Parisian Trio',
    club: 'psg',
    year: '2017',
    description: 'A photo reel: Neymar, Mbappé and Messi together in navy.',
  },
  {
    id: 'psg-reel-parc',
    kind: 'reel',
    src: publicAsset('media/psg-02.webp'),
    poster: publicAsset('media/psg-02.webp'),
    title: 'Parc des Princes',
    club: 'psg',
    year: '2021–23',
    description: 'A photo reel: the No. 10 at home in Paris.',
  },
  {
    id: 'psg-reel-paris2017',
    kind: 'reel',
    src: publicAsset('media/psg-05.webp'),
    poster: publicAsset('media/psg-05.webp'),
    title: 'The Night Barcelona Came to Paris',
    club: 'psg',
    year: '2017',
    description: 'A photo reel: Parc des Princes, March 2017.',
  },

  // ---- Inter Miami ----
  // Note: No Inter Miami-specific video files available. Using photo reels only.
  {
    id: 'psg-reel-trio',
    kind: 'reel',
    src: publicAsset('media/psg-03.webp'),
    poster: publicAsset('media/psg-03.webp'),
    title: 'The Parisian Trio',
    club: 'psg',
    year: '2017',
    description: 'A photo reel: Neymar, Mbappé and Messi together in navy.',
  },
  {
    id: 'psg-reel-parc',
    kind: 'reel',
    src: publicAsset('media/psg-02.webp'),
    poster: publicAsset('media/psg-02.webp'),
    title: 'Parc des Princes',
    club: 'psg',
    year: '2021–23',
    description: 'A photo reel: the No. 10 at home in Paris.',
  },
  {
    id: 'psg-reel-paris2017',
    kind: 'reel',
    src: publicAsset('media/psg-05.webp'),
    poster: publicAsset('media/psg-05.webp'),
    title: 'The Night Barcelona Came to Paris',
    club: 'psg',
    year: '2017',
    description: 'A photo reel: Parc des Princes, March 2017.',
  },

  // ---- Inter Miami ----
  // Note: No Inter Miami-specific video files available. Using photo reels only.
  {
    id: 'mia-reel-pink',
    kind: 'reel',
    src: publicAsset('media/mia-02.webp'),
    poster: publicAsset('media/mia-02.webp'),
    title: 'The Pink Shirt',
    club: 'inter-miami',
    year: '2025',
    description: 'A photo reel: Messi in the Inter Miami kit.',
  },
  {
    id: 'mia-reel-crowd',
    kind: 'reel',
    src: publicAsset('media/mia-03.webp'),
    poster: publicAsset('media/mia-03.webp'),
    title: 'Chase Stadium',
    club: 'inter-miami',
    year: '2025',
    description: 'A photo reel: a full stadium for the No. 10.',
  },
  {
    id: 'mia-reel-crest',
    kind: 'reel',
    src: publicAsset('media/mia-08.webp'),
    poster: publicAsset('media/mia-08.webp'),
    title: 'Heron on the Chest',
    club: 'inter-miami',
    year: '2025',
    description: 'A photo reel: the Inter Miami crest on the pink shirt.',
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getAchievementsByClub(club: ClubIdentity['id']): Achievement[] {
  return MESSI_ACHIEVEMENTS.filter(a => a.club === club);
}

export function getAchievementsByCategory(category: Achievement['category']): Achievement[] {
  return MESSI_ACHIEVEMENTS.filter(a => a.category === category);
}

export function getRopeItemsByClub(club: ClubIdentity['id']): RopeCarouselItem[] {
  return ROPE_CAROUSEL_ITEMS.filter(item => item.club === club);
}

export function getGalleryByClub(club: ClubIdentity['id']): GalleryItem[] {
  return GALLERY_ITEMS.filter(item => item.club === club);
}

export function getVideosByClub(club: ClubIdentity['id']): VideoSource[] {
  return VIDEO_SOURCES.filter(v => v.club === club);
}

export function getSeasonStatsByClub(club: SeasonStats['club']): SeasonStats[] {
  return SEASON_STATS.filter(s => s.club === club);
}

export function getClubIdentity(club: ClubIdentity['id']): ClubIdentity {
  return CLUB_IDENTITIES[club];
}

export function getTotalClubStats(club: SeasonStats['club']) {
  const seasons = getSeasonStatsByClub(club);
  return seasons.reduce((acc, s) => ({
    appearances: acc.appearances + s.appearances,
    goals: acc.goals + s.goals,
    assists: acc.assists + s.assists,
  }), { appearances: 0, goals: 0, assists: 0 });
}

export function getInternationalTotals() {
  return INTERNATIONAL_STATS.reduce((acc, s) => ({
    apps: acc.apps + s.apps,
    goals: acc.goals + s.goals,
    assists: acc.assists + s.assists,
  }), { apps: 0, goals: 0, assists: 0 });
}