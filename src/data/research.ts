/**
 * Schema and shared types for the optional Messi research pipeline.
 *
 * This module is CLI-only. It is never imported by the running exhibition and
 * must not contain a browser-visible API key or any `VITE_*` environment read.
 * The generated baseline lives in `research/baseline.json`; the CLI validates
 * it before writing so a malformed model response can never reach the site.
 */

import type { Schema } from '@google/genai';

export const RESEARCH_CATEGORIES = [
  'argentina',
  'barcelona',
  'psg',
  'inter-miami',
  'career-records',
  'football-news',
] as const;

export type ResearchCategory = (typeof RESEARCH_CATEGORIES)[number];

export const RESEARCH_CATEGORY_LABELS: Record<ResearchCategory, string> = {
  argentina: 'Argentina national team',
  barcelona: 'FC Barcelona',
  psg: 'Paris Saint-Germain',
  'inter-miami': 'Inter Miami CF',
  'career-records': 'Career records',
  'football-news': 'Verified football news',
};

export interface ResearchSource {
  title: string;
  url: string;
  publisher: string;
  publishedAt?: string;
}

export interface ResearchClaim {
  id: string;
  category: ResearchCategory;
  label: string;
  value: string;
  unit?: string;
  asOf: string;
  status: 'verified' | 'needs-review';
  source: ResearchSource;
  methodology?: string;
}

export interface ResearchBaseline {
  schemaVersion: 1;
  updatedAt: string;
  claims: ResearchClaim[];
}

export type ResearchAction =
  | 'add'
  | 'update'
  | 'conflict'
  | 'review'
  | 'unchanged'
  | 'missing';

export interface ResearchChange {
  action: ResearchAction;
  accepted: boolean;
  id: string;
  category: ResearchCategory;
  label: string;
  current: ResearchClaim | null;
  proposed: ResearchClaim | null;
  reason: string;
}

export interface ResearchPendingReport {
  schemaVersion: 1;
  generatedAt: string;
  model: string;
  categories: ResearchCategory[];
  counts: Record<ResearchAction, number>;
  changes: ResearchChange[];
  warnings: string[];
}

/**
 * Domains the pipeline treats as citable. Official bodies and clubs come
 * first; a short list of established newsrooms follows. Wikipedia is allowed
 * only because the exhibition's own baseline was cross-checked there.
 */
export const ALLOWED_SOURCE_HOSTS = [
  'fifa.com',
  'afa.com.ar',
  'conmebol.com',
  'concacaf.com',
  'uefa.com',
  'fcbarcelona.com',
  'psg.fr',
  'ligue1.com',
  'intermiamicf.com',
  'mlssoccer.com',
  'messi.com',
  'reuters.com',
  'apnews.com',
  'bbc.com',
  'bbc.co.uk',
  'espn.com',
  'espn.co.uk',
  'lequipe.fr',
  'francefootball.fr',
  'tycsports.com',
  'ole.com.ar',
  'clarin.com',
  'lanacion.com.ar',
  'infobae.com',
  'theguardian.com',
  'nytimes.com',
  'wikipedia.org',
] as const;

export const SOURCE_HOST_HINT =
  'fifa.com, afa.com.ar, conmebol.com, concacaf.com, uefa.com, fcbarcelona.com, ' +
  'psg.fr, ligue1.com, intermiamicf.com, mlssoccer.com, messi.com, reuters.com, ' +
  'apnews.com, bbc.com, espn.com, lequipe.fr, francefootball.fr, tycsports.com, ' +
  'ole.com.ar, theguardian.com, nytimes.com or wikipedia.org';

/** JSON schema passed to Gemini so the model cannot return prose. */
export const RESEARCH_RESPONSE_SCHEMA: Schema = {
  type: 'OBJECT' as Schema['type'],
  properties: {
    claims: {
      type: 'ARRAY' as Schema['type'],
      minItems: '0',
      maxItems: '12',
      items: {
        type: 'OBJECT' as Schema['type'],
        properties: {
          id: {
            type: 'STRING' as Schema['type'],
            description:
              'Stable lowercase dot-separated key, for example argentina.caps or barcelona.goals.',
          },
          category: {
            type: 'STRING' as Schema['type'],
            format: 'enum',
            enum: [...RESEARCH_CATEGORIES],
          },
          label: {
            type: 'STRING' as Schema['type'],
            description: 'Short human-readable name, for example "Senior appearances".',
          },
          value: {
            type: 'STRING' as Schema['type'],
            description:
              'The figure or fact as a concise string. Put the unit in `unit`, not here.',
          },
          unit: {
            type: 'STRING' as Schema['type'],
            description: 'Optional unit, for example caps, goals, trophies or titles.',
          },
          asOf: {
            type: 'STRING' as Schema['type'],
            format: 'date',
            description: 'Date on which this value was true, in YYYY-MM-DD form.',
          },
          status: {
            type: 'STRING' as Schema['type'],
            format: 'enum',
            enum: ['verified', 'needs-review'],
          },
          source: {
            type: 'OBJECT' as Schema['type'],
            properties: {
              title: { type: 'STRING' as Schema['type'] },
              url: {
                type: 'STRING' as Schema['type'],
                description: 'Direct https URL to the page supporting the claim.',
              },
              publisher: { type: 'STRING' as Schema['type'] },
              publishedAt: {
                type: 'STRING' as Schema['type'],
                format: 'date',
                description: 'Optional publication date, YYYY-MM-DD.',
              },
            },
            required: ['title', 'url', 'publisher'],
            propertyOrdering: ['title', 'url', 'publisher', 'publishedAt'],
          },
          methodology: {
            type: 'STRING' as Schema['type'],
            description: 'Optional one-sentence note on how the figure was counted.',
          },
        },
        required: ['id', 'category', 'label', 'value', 'asOf', 'status', 'source'],
        propertyOrdering: [
          'id',
          'category',
          'label',
          'value',
          'unit',
          'asOf',
          'status',
          'source',
          'methodology',
        ],
      },
    },
  },
  required: ['claims'],
  propertyOrdering: ['claims'],
};
