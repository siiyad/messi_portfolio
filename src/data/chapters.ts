import type { ChapterId } from './media/images';

export interface ChapterStat {
  value: number;
  suffix?: string;
  label: string;
  note: string;
}

export interface Honour {
  year: string;
  title: string;
  detail: string;
}

export interface TimelineEntry {
  year: string;
  title: string;
  body: string;
  tag?: 'debut' | 'title' | 'record' | 'chapter' | 'farewell';
}

export interface ChapterQuote {
  text: string;
  attribution: string;
}

export interface ChapterMoment {
  imageId: string;
  secondaryImageId?: string;
  year: string;
  kicker: string;
  title: string;
  body: string[];
  caption: string;
  position?: string;
  layout: 'split' | 'overlay' | 'frame' | 'stack';
}

export interface Chapter {
  id: ChapterId;
  index: string;
  route: string;
  navLabel: string;
  name: string;
  shortName: string;
  identitySubtitle: string;
  accent: string;
  accentSoft: string;
  theme: 'light' | 'dark';
  metaTitle: string;
  metaDescription: string;
  hero: {
    eyebrow: string;
    headline: string;
    lines: string[];
    emphasis: number;
    dek: string;
    meta: string;
    imageId: string;
    position?: string;
  };
  moment: ChapterMoment;
  intro: {
    label: string;
    title: string;
    body: string[];
    imageId: string;
    caption: string;
    quote?: ChapterQuote;
  };
  stats: {
    label: string;
    title: string;
    note: string;
    items: ChapterStat[];
  };
  feature: {
    kind: 'video' | 'photo';
    videoId?: string;
    imageId?: string;
    label: string;
    title: string;
    body: string[];
    note: string;
  };
  honours: {
    label: string;
    title: string;
    intro: string;
    items: Honour[];
  };
  timeline: {
    label: string;
    title: string;
    intro: string;
    items: TimelineEntry[];
  };
  gallery: {
    label: string;
    title: string;
    intro: string;
    imageIds: string[];
  };
  strip: {
    label: string;
    title: string;
    imageIds: string[];
  };
  rope: {
    label: string;
    title: string;
    intro: string;
    imageIds: string[];
  };
  next: {
    to: string;
    label: string;
    title: string;
  };
  sources: Array<{ label: string; url: string }>;
}

export const CHAPTERS: Record<ChapterId, Chapter> = {
  argentina: {
    id: 'argentina',
    index: '01',
    route: '/',
    navLabel: 'Argentina',
    name: 'Argentina',
    shortName: 'ARG',
    identitySubtitle: 'ARGENTINA #10',
    accent: '#3f7fae',
    accentSoft: '#dceaf3',
    theme: 'dark',
    metaTitle: 'Argentina — Messi Legacy V3',
    metaDescription:
      'Step inside Estadio Celeste: 208 caps, 126 goals, a Copa América, a World Cup, and a farewell in Buenos Aires.',
    hero: {
      eyebrow: 'Chapter 01 · Argentina',
      headline: 'THE DREAM. THE JOURNEY. THE LEGACY.',
      lines: ['THE DREAM.', 'THE JOURNEY.', 'THE LEGACY.'],
      emphasis: 1,
      dek: 'Lionel Messi. Argentina’s number 10. A story written inside sky blue and white.',
      meta: '208 caps · 126 goals · 2005–2026',
      imageId: 'arg-hero',
      position: 'center 8%',
    },
    moment: {
      imageId: 'arg-lift',
      secondaryImageId: 'arg-celebrate',
      year: '2022',
      kicker: 'The iconic moment',
      title: 'The night the wait ended.',
      body: [
        'Lusail, 18 December 2022. Argentina beat France on penalties after a 3–3 final. Messi lifts the World Cup, the one trophy the country had waited for since 1986.',
        'The photograph is the end of the argument: a player and a country, finally, at the same height. The rest of this chapter is the road that led there.',
      ],
      caption: 'Lionel Messi lifts the FIFA World Cup trophy above a crowd of Argentina players.',
      position: 'center 24%',
      layout: 'split',
    },
    intro: {
      label: 'The Weight of a Country',
      title: 'He did not carry Argentina alone. It felt that way.',
      body: [
        'Rosario, 1987. A boy with a growth-hormone condition and a left foot that moved faster than the defenders around him. By thirteen he was in Barcelona. By seventeen he was in the first team. Argentina, meanwhile, waited.',
        'The wait became a story of its own: a debut at eighteen, an Olympic gold, a World Cup final lost in extra time, three Copa América finals lost in three years, a retirement, a return. Then, in 2021, a Copa América at the Maracanã. In 2022, a World Cup in Qatar. In 2024, another Copa.',
        'In 2026 he led Argentina to one more final, in New Jersey. Spain won it in extra time. A few months later, in Buenos Aires, he said goodbye. This chapter is not a coronation. It is a long, difficult promise finally kept.',
      ],
      imageId: 'arg-mexico',
      caption:
        'Argentina supporters and their No. 10, Qatar 2022. Photograph: Hossein Zohrevand, CC BY 4.0.',
    },
    stats: {
      label: 'The Record',
      title: 'Twenty-one years in sky blue and white.',
      note: 'Final record after the 6 October 2026 farewell friendly vs Benin in Buenos Aires (3–0 win, 1 penalty goal). Reuters’ 31 August retirement report cited 207 caps and 125 goals prior to that farewell match.',
      items: [
        { value: 208, label: 'Caps', note: 'Argentina’s most-capped player.' },
        { value: 126, label: 'Goals', note: 'Argentina’s all-time leading scorer.' },
        { value: 4, label: 'Senior titles', note: 'World Cup, two Copas, Finalissima.' },
        { value: 21, label: 'Years', note: '2005 debut to 2026 farewell.' },
      ],
    },
    feature: {
      kind: 'video',
      videoId: 'arg-matchday',
      label: 'The Country in the Stands',
      title: 'A shirt, a people, a way of belonging.',
      body: [
        'The Argentina story is never only ninety minutes. It is the mural on the wall, the shirt on the back, the bus ride, the square, the grandmother’s television.',
        'This silent montage moves between supporters and the pitch — the two halves of the same idea.',
      ],
      note: 'Silent footage · 1:22 · Original project archive',
    },
    honours: {
      label: 'The Honours',
      title: 'Six trophies in sky blue and white.',
      intro:
        'From the youth World Cup in 2005 to the Copa América in 2024, the international honours that frame the career.',
      items: [
        {
          year: '2005',
          title: 'FIFA World Youth Championship',
          detail: 'Netherlands. Golden Ball and Golden Boot.',
        },
        {
          year: '2008',
          title: 'Olympic Gold Medal',
          detail: 'Beijing. Argentina’s second Olympic football gold.',
        },
        {
          year: '2021',
          title: 'Copa América',
          detail: 'Brazil. Argentina’s first senior title in 28 years.',
        },
        {
          year: '2022',
          title: 'Finalissima',
          detail: 'Wembley. South American champions beat Italy.',
        },
        {
          year: '2022',
          title: 'FIFA World Cup',
          detail: 'Qatar. Argentina’s third world title, and his first.',
        },
        {
          year: '2024',
          title: 'Copa América',
          detail: 'United States. Back-to-back continental titles.',
        },
      ],
    },
    timeline: {
      label: 'The Long Road',
      title: 'From Rosario to a farewell in Buenos Aires.',
      intro:
        'The Argentina chapter in ten moments. Each one was chosen for what it changed, not for a highlight reel.',
      items: [
        {
          year: '1987',
          title: 'Born in Rosario',
          body: 'Lionel Andrés Messi is born on 24 June, the third child of Jorge and Celia.',
          tag: 'chapter',
        },
        {
          year: '2000',
          title: 'The napkin contract',
          body: 'Barcelona’s Carles Rexach commits the club to signing Messi on a paper napkin. The family moves to Catalonia.',
          tag: 'chapter',
        },
        {
          year: '2004',
          title: 'Barcelona debut',
          body: 'He makes his official first-team debut for Barcelona at seventeen, beginning the club chapter.',
          tag: 'debut',
        },
        {
          year: '2005',
          title: 'Argentina debut and a youth world title',
          body: 'He debuts against Hungary in August, then wins the FIFA World Youth Championship with Argentina’s under-20s.',
          tag: 'debut',
        },
        {
          year: '2008',
          title: 'Olympic gold',
          body: 'Beijing. Argentina beat Nigeria in the final; Messi returns with a gold medal.',
          tag: 'title',
        },
        {
          year: '2014',
          title: 'A World Cup final and the Golden Ball',
          body: 'Argentina reach the final in Brazil and lose to Germany in extra time. Messi is named the tournament’s best player.',
          tag: 'record',
        },
        {
          year: '2021',
          title: 'Copa América at the Maracanã',
          body: 'Argentina beat Brazil 1–0 in Rio. The senior trophy drought ends after 28 years.',
          tag: 'title',
        },
        {
          year: '2022',
          title: 'World champions',
          body: 'Argentina beat France on penalties after a 3–3 final. Messi wins his second World Cup Golden Ball.',
          tag: 'title',
        },
        {
          year: '2024',
          title: 'Back-to-back Copas',
          body: 'Argentina retain the Copa América in the United States.',
          tag: 'title',
        },
        {
          year: '2026',
          title: 'One last final, one last game',
          body: 'Argentina reach the 2026 final, where Spain win 1–0 in extra time. Messi takes the Silver Ball and Silver Boot, announces his international retirement on 31 August, then returns for a farewell friendly against Benin in Buenos Aires on 6 October — a 3–0 win in which he scores.',
          tag: 'farewell',
        },
      ],
    },
    gallery: {
      label: 'The Argentina Archive',
      title: 'Photographs from a country and its No. 10.',
      intro:
        'Matchdays, tributes and the supporters who made the stands part of the story.',
      imageIds: ['arg-portrait', 'arg-ballon', 'arg-gala', 'arg-buenos-aires'],
    },
    strip: {
      label: 'The Stands',
      title: 'The other half of the team.',
      imageIds: ['arg-poland', 'arg-farewell-graphic', 'arg-squad-farewell'],
    },
    rope: {
      label: 'The Memory Line',
      title: 'Argentina, frame by frame.',
      intro:
        'Drag the rope to move through the chapter. Every photograph is sourced and captioned.',
      imageIds: [
        'arg-lift',
        'arg-celebrate',
        'arg-portrait',
        'arg-ballon',
        'arg-gala',
        'arg-farewell-graphic',
      ],
    },
    next: {
      to: '/barcelona',
      label: 'Chapter 02',
      title: 'Barcelona',
    },
    sources: [
      {
        label: 'Lionel Messi — career overview (Wikipedia, retrieved 11 Dec 2026)',
        url: 'https://en.wikipedia.org/wiki/Lionel_Messi',
      },
      {
        label: 'Argentina national team — official site',
        url: 'https://www.afa.com.ar/',
      },
      {
        label: 'FIFA World Cup Qatar 2022 — tournament archive',
        url: 'https://www.fifa.com/en/tournaments/mens/worldcup/qatar2022',
      },
    ],
  },

  barcelona: {
    id: 'barcelona',
    index: '02',
    route: '/barcelona',
    navLabel: 'Barcelona',
    name: 'FC Barcelona',
    shortName: 'BAR',
    identitySubtitle: 'FC BARCELONA #10',
    accent: '#8e2336',
    accentSoft: '#f1dfe2',
    theme: 'light',
    metaTitle: 'Barcelona — Messi Legacy V3',
    metaDescription:
      'Step inside the Blaugrana Amphitheatre: 778 appearances, 672 goals, 35 official trophies (34 matchday) and an era that changed the game.',
    hero: {
      eyebrow: 'Chapter 02 · FC Barcelona',
      headline: 'AN ERA THAT CHANGED THE GAME.',
      lines: ['AN ERA', 'THAT CHANGED', 'THE GAME.'],
      emphasis: 2,
      dek: 'Seventeen seasons, 672 goals, and a left foot that bent every geometry on the pitch.',
      meta: '778 appearances · 672 goals · 2004–2021',
      imageId: 'bar-hero',
      position: 'center 6%',
    },
    moment: {
      imageId: 'bar-shirt',
      year: '2004–2021',
      kicker: 'The object',
      title: 'The shirt, held up.',
      body: [
        'Messi lifts the Barcelona No. 10 above his head. The number, the name, the stadium — the chapter in a single frame.',
        'Seventeen seasons, 672 goals, 35 official club trophies (34 under strict matchday-squad rules).',
      ],
      caption: 'Lionel Messi holds up his Barcelona No. 10 shirt at Camp Nou.',
      position: 'center 18%',
      layout: 'frame',
    },
    intro: {
      label: 'La Masia to the World',
      title: 'The smallest player on the pitch became the centre of it.',
      body: [
        'He arrived at La Masia at thirteen, small for his age and far from home. Barcelona paid for the growth-hormone treatment that Newell’s could not. The club got a footballer who would redefine what a forward could be.',
        'The numbers are almost absurd: 672 goals in 778 appearances, ten La Liga titles, four Champions Leagues, six Ballons d’Or won while wearing the shirt. But the numbers are not the point. The point is the angle of the body before the pass, the way the ball stayed close enough to seem attached, the calm in a stadium of ninety thousand.',
        'He left in 2021, in tears, because the club could not make the finances work. The chapter ends there. The influence did not.',
      ],
      imageId: 'bar-camp-nou-1',
      caption:
        'Messi during a La Liga match at Camp Nou. Photograph: Ank Kumar, CC BY-SA 4.0.',
    },
    stats: {
      label: 'The Record',
      title: 'Seventeen seasons, one standard.',
      note: 'FC Barcelona officially credits 35 trophies (including the 2005 Supercopa de España, 8 total). Strict matchday-squad counts exclude 2005, giving 34.',
      items: [
        { value: 778, label: 'Appearances', note: 'Across all competitions.' },
        { value: 672, label: 'Goals', note: 'All-time single-club record.' },
        { value: 35, label: 'Official trophies', note: '34 strict matchday-squad count.' },
        { value: 4, label: 'Champions Leagues', note: '2006, 2009, 2011, 2015.' },
      ],
    },
    feature: {
      kind: 'video',
      videoId: 'bar-chelsea',
      label: 'Camp Nou, 2012',
      title: 'A European night from the stands.',
      body: [
        'Wide stadium-view archive footage from Barcelona v Chelsea in the 2012 UEFA Champions League semi-final at Camp Nou (CC BY 3.0, Marc Cluet).',
        'Following our frame-by-frame media audit, a misassigned clip showing Argentina’s 2026 navy kit was moved back to the Argentina chapter so Barcelona holds only verified Barcelona footage.',
      ],
      note: 'Silent footage · 0:11 · CC BY 3.0 · Marc Cluet',
    },
    honours: {
      label: 'The Honours',
      title: 'A trophy cabinet built over seventeen years.',
      intro:
        'The major team honours won with Barcelona. The full list runs from the 2005 La Liga to the 2021 Copa del Rey.',
      items: [
        { year: '×10', title: 'La Liga', detail: '2004–05 to 2018–19.' },
        { year: '×4', title: 'UEFA Champions League', detail: '2006, 2009, 2011, 2015.' },
        { year: '×7', title: 'Copa del Rey', detail: '2009 to 2021.' },
        { year: '×8', title: 'Supercopa de España', detail: '2005–2018 (7 matchday; 2005 squad).' },
        { year: '×3', title: 'UEFA Super Cup', detail: '2009, 2011, 2015.' },
        { year: '×3', title: 'FIFA Club World Cup', detail: '2009, 2011, 2015.' },
      ],
    },
    timeline: {
      label: 'The Barcelona Years',
      title: 'From a napkin to a farewell press conference.',
      intro:
        'Nine moments that trace the arc from La Masia to the greatest club career of his generation.',
      items: [
        {
          year: '2000',
          title: 'The napkin',
          body: 'Carles Rexach writes Barcelona’s commitment to sign Messi on a napkin. The family moves from Rosario to Catalonia.',
          tag: 'chapter',
        },
        {
          year: '2004',
          title: 'First-team debut',
          body: 'Messi makes his official Barcelona debut at seventeen. An era begins almost quietly.',
          tag: 'debut',
        },
        {
          year: '2005',
          title: 'First senior goal',
          body: 'He scores his first Barcelona goal against Albacete, becoming the club’s youngest scorer at the time.',
          tag: 'record',
        },
        {
          year: '2006',
          title: 'First Champions League',
          body: 'Barcelona beat Arsenal in Paris. Messi is part of the squad that lifts the trophy.',
          tag: 'title',
        },
        {
          year: '2009',
          title: 'The first treble',
          body: 'La Liga, Copa del Rey and Champions League in one season. The first of four consecutive Ballons d’Or follows.',
          tag: 'title',
        },
        {
          year: '2011',
          title: 'Wembley',
          body: 'Barcelona beat Manchester United in the 2011 Champions League final. Many regard it as the peak of the team.',
          tag: 'title',
        },
        {
          year: '2012',
          title: '91 goals in a calendar year',
          body: 'A record that still stands for the most goals scored in a single calendar year in top-level football.',
          tag: 'record',
        },
        {
          year: '2015',
          title: 'The second treble',
          body: 'La Liga, Copa del Rey and Champions League again, with the MSN front three of Messi, Suárez and Neymar.',
          tag: 'title',
        },
        {
          year: '2021',
          title: 'The farewell',
          body: 'After 778 appearances and 672 goals, Barcelona announce that financial constraints prevent a new contract. Messi leaves in tears.',
          tag: 'farewell',
        },
      ],
    },
    gallery: {
      label: 'The Barcelona Archive',
      title: 'Camp Nou, in available light.',
      intro:
        'Four frames from a La Liga afternoon at Camp Nou — the pitch, the crowd and the No. 10.',
      imageIds: ['bar-camp-nou-2', 'bar-camp-nou-3', 'bar-camp-nou-4', 'bar-camp-nou-6'],
    },
    strip: {
      label: 'Camp Nou',
      title: 'The same pitch, different angles.',
      imageIds: ['bar-camp-nou-5', 'bar-camp-nou-7', 'bar-camp-nou-8'],
    },
    rope: {
      label: 'The Memory Line',
      title: 'Barcelona, frame by frame.',
      intro:
        'Drag the rope through the Blaugrana archive. Every photograph is sourced and captioned.',
      imageIds: [
        'bar-shirt',
        'bar-camp-nou-1',
        'bar-camp-nou-3',
        'bar-camp-nou-5',
        'bar-camp-nou-7',
        'bar-camp-nou-8',
      ],
    },
    next: {
      to: '/psg',
      label: 'Chapter 03',
      title: 'Paris Saint-Germain',
    },
    sources: [
      {
        label: 'Lionel Messi — career overview (Wikipedia, retrieved 11 Dec 2026)',
        url: 'https://en.wikipedia.org/wiki/Lionel_Messi',
      },
      {
        label: 'FC Barcelona — official site',
        url: 'https://www.fcbarcelona.com/',
      },
      {
        label: 'UEFA Champions League — official archive',
        url: 'https://www.uefa.com/uefachampionsleague/',
      },
    ],
  },

  psg: {
    id: 'psg',
    index: '03',
    route: '/psg',
    navLabel: 'PSG',
    name: 'Paris Saint-Germain',
    shortName: 'PSG',
    identitySubtitle: 'PARIS SAINT-GERMAIN #30',
    accent: '#1d315c',
    accentSoft: '#dfe4ee',
    theme: 'dark',
    metaTitle: 'Paris Saint-Germain — Messi Legacy V3',
    metaDescription:
      'Step inside Parc de Lumière: two seasons in Paris, 75 appearances, 32 goals, two Ligue 1 titles and a World Cup won in between.',
    hero: {
      eyebrow: 'Chapter 03 · Paris Saint-Germain',
      headline: 'A DIFFERENT SHADE OF BLUE.',
      lines: ['A DIFFERENT', 'SHADE OF BLUE.'],
      emphasis: 1,
      dek: 'Lionel Messi — Two seasons in Paris, two league titles, and a World Cup won in the middle of it.',
      meta: '75 appearances · 32 goals · 2021–2023',
      imageId: 'psg-marseille',
      position: 'center 4%',
    },
    moment: {
      imageId: 'psg-trio',
      year: '2021',
      kicker: 'The idea',
      title: 'Three forwards, one promise.',
      body: [
        'Messi, Neymar and Mbappé in Paris, 2021. The forward line was the project’s headline and its best argument.',
        'The Champions League never followed. Two Ligue 1 titles did. The chapter is short, and it does not pretend otherwise.',
      ],
      caption: 'Kylian Mbappé, Lionel Messi and Neymar stand together in Paris Saint-Germain kit.',
      position: 'center 30%',
      layout: 'overlay',
    },
    intro: {
      label: 'The Paris Interlude',
      title: 'A short chapter, written between two continents.',
      body: [
        'He arrived in August 2021, two days after the tears at Camp Nou. Paris was supposed to be the next great project: Messi, Neymar and Mbappé in the same forward line, a club built to win Europe.',
        'It did not become the Champions League story anyone imagined. It became something quieter and, in its own way, more human: a first season of adaptation, a second season of 16 goals and 16 assists in the league, and a World Cup won in the middle of it all.',
        'Two Ligue 1 titles and a Trophée des Champions. Then, in June 2023, the chapter closed. PSG is the shortest chapter in this exhibition, but it is not a footnote.',
      ],
      imageId: 'psg-portrait',
      caption:
        'Lionel Messi in the Paris Saint-Germain home shirt. Photograph: Bigmatbasket, CC BY-SA 4.0.',
    },
    stats: {
      label: 'The Record',
      title: 'Two seasons, measured without embellishment.',
      note: 'All competitions. Figures per the official career record, 2021–2023.',
      items: [
        { value: 75, label: 'Appearances', note: 'Across Ligue 1, cups and Europe.' },
        { value: 32, label: 'Goals', note: 'Including 22 in Ligue 1.' },
        { value: 2, label: 'Ligue 1 titles', note: '2021–22 and 2022–23.' },
        { value: 3, label: 'Trophies', note: 'Two leagues and the 2022 Trophée des Champions.' },
      ],
    },
    feature: {
      kind: 'photo',
      imageId: 'psg-portrait',
      label: 'A Photographic Chapter',
      title: 'No footage. Four photographs. No invention.',
      body: [
        'There is no verified PSG match footage in this archive. Rather than dress a still image as video, this chapter stays photographic.',
        'Four images carry the Paris story: the portrait, the full kit, the trio, and a match against Marseille in October 2021. The captions identify exactly what each frame shows.',
      ],
      note: 'Photographic editorial · No video substitute',
    },
    honours: {
      label: 'The Honours',
      title: 'Three trophies in two seasons.',
      intro:
        'The team honours won during the Paris chapter. The Champions League is absent; that is part of the story too.',
      items: [
        {
          year: '2021–22',
          title: 'Ligue 1',
          detail: 'PSG’s tenth league title, and Messi’s first outside Spain.',
        },
        {
          year: '2022',
          title: 'Trophée des Champions',
          detail: 'A 4–0 win over Nantes in Tel Aviv.',
        },
        {
          year: '2022–23',
          title: 'Ligue 1',
          detail: 'PSG’s eleventh league title, and Messi’s second in a row.',
        },
      ],
    },
    timeline: {
      label: 'The Paris Years',
      title: 'Arrival, adaptation, departure.',
      intro:
        'Five moments from a chapter that lasted only two seasons but sat between a Copa América and an MLS title.',
      items: [
        {
          year: '2021',
          title: 'The arrival',
          body: 'On 10 August, Messi joins PSG on a two-year contract. He takes the No. 30 shirt, the number he wore on his Barcelona debut.',
          tag: 'chapter',
        },
        {
          year: '2021',
          title: 'First goal, first league title',
          body: 'He scores his first PSG goal against Manchester City in the Champions League. PSG win Ligue 1 in his first season.',
          tag: 'title',
        },
        {
          year: '2022',
          title: 'A World Cup in the middle',
          body: 'While a PSG player, Messi captains Argentina to the 2022 World Cup in Qatar. He returns to Paris as a world champion.',
          tag: 'record',
        },
        {
          year: '2022–23',
          title: '16 goals, 16 assists',
          body: 'His second season produces 16 league goals and 16 assists. PSG retain Ligue 1; Messi is named the league’s best foreign player.',
          tag: 'title',
        },
        {
          year: '2023',
          title: 'The departure',
          body: 'After 75 appearances and 32 goals, the contract ends. He leaves for Inter Miami.',
          tag: 'farewell',
        },
      ],
    },
    gallery: {
      label: 'The Paris Archive',
      title: 'Four frames, precisely captioned.',
      intro:
        'No substitutes, no mismatched shirts. These are the four verified PSG photographs in the archive.',
      imageIds: ['psg-portrait', 'psg-full', 'psg-trio', 'psg-marseille'],
    },
    strip: {
      label: 'Paris',
      title: 'The chapter in four frames.',
      imageIds: ['psg-portrait', 'psg-full', 'psg-trio', 'psg-marseille'],
    },
    rope: {
      label: 'The Memory Line',
      title: 'Paris, frame by frame.',
      intro:
        'Drag the rope through four verified photographs. The chapter is short by design.',
      imageIds: ['psg-portrait', 'psg-full', 'psg-trio', 'psg-marseille'],
    },
    next: {
      to: '/inter-miami',
      label: 'Chapter 04',
      title: 'Inter Miami',
    },
    sources: [
      {
        label: 'Lionel Messi — career overview (Wikipedia, retrieved 11 Dec 2026)',
        url: 'https://en.wikipedia.org/wiki/Lionel_Messi',
      },
      {
        label: 'Paris Saint-Germain — official site',
        url: 'https://www.psg.fr/',
      },
      {
        label: 'Ligue 1 — official site',
        url: 'https://www.ligue1.com/',
      },
    ],
  },

  'inter-miami': {
    id: 'inter-miami',
    index: '04',
    route: '/inter-miami',
    navLabel: 'Inter Miami',
    name: 'Inter Miami CF',
    shortName: 'MIA',
    identitySubtitle: 'INTER MIAMI #10',
    accent: '#c65f80',
    accentSoft: '#f6e1e8',
    theme: 'light',
    metaTitle: 'Inter Miami — Messi Legacy V3',
    metaDescription:
      'Step inside Vice Neon Arena: 126 appearances, 107 goals, four trophies, MLS Cup 2025 and three consecutive MLS MVP awards (2024–2026).',
    hero: {
      eyebrow: 'Chapter 04 · Inter Miami',
      headline: 'A NEW CITY. A NEW CHAPTER.',
      lines: ['A NEW CITY.', 'A NEW', 'CHAPTER.'],
      emphasis: 2,
      dek: 'Fort Lauderdale to MLS Cup, Nu Stadium and three consecutive MVP seasons in pink.',
      meta: '126 appearances · 107 goals · 2023–Present',
      imageId: 'mia-portrait',
      position: 'center 8%',
    },
    moment: {
      imageId: 'mia-ten',
      secondaryImageId: 'mia-away',
      year: '2025',
      kicker: 'The arrival',
      title: 'The pink No. 10.',
      body: [
        'New England v Inter Miami, 9 July 2025. Eight photographs from one away day — and the pink No. 10 at the centre of them.',
        'The chapter is still open. The archive is already a record of a league changing around one player.',
      ],
      caption: 'Lionel Messi stands with his back to the camera in the pink No. 10 shirt.',
      position: 'center 24%',
      layout: 'stack',
    },
    intro: {
      label: 'A New Continent',
      title: 'He went to Miami to play. The league changed around him.',
      body: [
        'The announcement came in June 2023. By the time he walked out at DRV PNK Stadium, the tickets were gone, the shirts were gone, and MLS had a new centre of gravity.',
        'The football came quickly: nine goals in his first six games, a Leagues Cup in his first month, a Supporters’ Shield in 2024, a first MLS Cup in 2025. The MVP awards followed in 2024 and 2025. In 2026, the club moved into Nu Stadium and added the Campeones Cup.',
        'This is the open chapter. Not an ending, not yet — a player and a league still finding out what the next season can be.',
      ],
      imageId: 'mia-pre',
      caption:
        'Messi walks out in the Inter Miami warm-up kit before kick-off, New England, July 2025.',
    },
    stats: {
      label: 'The Record',
      title: 'A chapter still being written.',
      note: 'All-competition Inter Miami record through December 2026 (MLS 84/76, Playoffs 11/7, Leagues Cup 13/14, Concacaf Champions Cup 12/8, Club World Cup 4/1, Campeones Cup 1/1, U.S. Open Cup 1/0).',
      items: [
        { value: 126, label: 'Appearances', note: 'Since joining in July 2023.' },
        { value: 107, label: 'Goals', note: 'Across all competitions.' },
        { value: 4, label: 'Trophies', note: 'Leagues Cup, Shield, MLS Cup, Campeones.' },
        { value: 3, label: 'MLS MVP awards', note: '2024, 2025 & 2026 (3 consecutive).' },
      ],
    },
    feature: {
      kind: 'photo',
      imageId: 'mia-ten',
      label: 'A Photographic Chapter',
      title: 'No footage. The pink shirt, in stills.',
      body: [
        'There is no verified Inter Miami match footage in this archive. The chapter is built from eight photographs taken at New England v Inter Miami in July 2025, plus the crest detail.',
        'No still is labelled as video. No player is substituted. The photographs do the work.',
      ],
      note: 'Photographic editorial · No video substitute',
    },
    honours: {
      label: 'The Honours',
      title: 'Four trophies in four seasons.',
      intro:
        'The team honours won since Messi’s arrival, from the first Leagues Cup to the 2026 Campeones Cup.',
      items: [
        {
          year: '2023',
          title: 'Leagues Cup',
          detail: 'Inter Miami’s first major trophy. Messi top scorer and best player.',
        },
        {
          year: '2024',
          title: 'Supporters’ Shield',
          detail: 'A record 74-point regular season in MLS.',
        },
        {
          year: '2025',
          title: 'MLS Cup',
          detail: 'A 3–1 win over Vancouver Whitecaps. Messi provides two assists and is named MLS Cup MVP.',
        },
        {
          year: '2026',
          title: 'Campeones Cup',
          detail: 'Inter Miami add the CONCACAF–MLS champions match to the cabinet.',
        },
      ],
    },
    timeline: {
      label: 'The Miami Years',
      title: 'From the first press conference to Nu Stadium.',
      intro:
        'Six moments from the Inter Miami chapter, including the records and the trophies.',
      items: [
        {
          year: '2023',
          title: 'The arrival',
          body: 'Messi signs for Inter Miami on 15 July. His first six games produce nine goals.',
          tag: 'chapter',
        },
        {
          year: '2023',
          title: 'The first trophy',
          body: 'Inter Miami beat Nashville SC in the Leagues Cup final. The club wins its first major honour.',
          tag: 'title',
        },
        {
          year: '2024',
          title: 'Supporters’ Shield and MVP',
          body: 'Miami finish with a record 74 points. Messi scores 20 and assists 16 in 19 league matches and is named MLS MVP.',
          tag: 'record',
        },
        {
          year: '2025',
          title: 'Golden Boot, MLS Cup, contract',
          body: 'Messi wins the MLS Golden Boot with 29 goals and 19 assists, signs through 2028, then leads Miami to a 3–1 MLS Cup win over Vancouver.',
          tag: 'title',
        },
        {
          year: '2025',
          title: 'Second straight MVP',
          body: 'He becomes the first player in MLS history to win the MVP award in consecutive seasons.',
          tag: 'record',
        },
        {
          year: '2026',
          title: 'Nu Stadium, 3rd MVP & Campeones Cup',
          body: 'Inter Miami move into Nu Stadium in April, add the Campeones Cup, and Messi claims a second straight MLS Golden Boot (26 goals, 17 assists) plus a historic third consecutive Landon Donovan MLS MVP.',
          tag: 'record',
        },
      ],
    },
    gallery: {
      label: 'The Miami Archive',
      title: 'Eight frames from one away day.',
      intro:
        'The chapter uses all eight photographs from New England v Inter Miami, 9 July 2025. These four close the archive.',
      imageIds: ['mia-stand', 'mia-ball', 'mia-wave', 'mia-crest'],
    },
    strip: {
      label: 'Matchday',
      title: 'One day, eight frames.',
      imageIds: [
        'mia-pre',
        'mia-away',
        'mia-ten',
        'mia-stand',
        'mia-portrait',
        'mia-ball',
        'mia-wave',
        'mia-crest',
      ],
    },
    rope: {
      label: 'The Memory Line',
      title: 'Miami, frame by frame.',
      intro:
        'Drag the rope through the pink archive. Every photograph is sourced and captioned.',
      imageIds: [
        'mia-portrait',
        'mia-ten',
        'mia-away',
        'mia-ball',
        'mia-wave',
        'mia-crest',
      ],
    },
    next: {
      to: '/argentina',
      label: 'Back to the beginning',
      title: 'Argentina',
    },
    sources: [
      {
        label: 'Lionel Messi — career overview (Wikipedia, retrieved 11 Dec 2026)',
        url: 'https://en.wikipedia.org/wiki/Lionel_Messi',
      },
      {
        label: 'Lionel Messi — Inter Miami player profile',
        url: 'https://www.intermiamicf.com/players/lionel-messi/',
      },
      {
        label: 'Major League Soccer — official site',
        url: 'https://www.mlssoccer.com/',
      },
    ],
  },
};

export const CHAPTER_LIST = [
  CHAPTERS.argentina,
  CHAPTERS.barcelona,
  CHAPTERS.psg,
  CHAPTERS['inter-miami'],
] as const;

export const getChapter = (id: ChapterId): Chapter => CHAPTERS[id];

export const getChapterByPath = (pathname: string): Chapter => {
  if (pathname === '/' || pathname === '/argentina') return CHAPTERS.argentina;
  if (pathname.startsWith('/barcelona')) return CHAPTERS.barcelona;
  if (pathname.startsWith('/psg')) return CHAPTERS.psg;
  if (pathname.startsWith('/inter-miami')) return CHAPTERS['inter-miami'];
  return CHAPTERS.argentina;
};
