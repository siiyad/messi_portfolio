/**
 * Optional, CLI-only Messi research refresh.
 *
 * Usage:
 *   npm run research:messi
 *   npm run research:messi -- --category=inter-miami
 *   npm run research:messi -- --dry-run
 *
 * The Gemini key is read from `.env.local` (local) or the
 * `GEMINI_API_KEY` GitHub Actions secret. It is never read by the browser and
 * never uses a `VITE_*` name.
 *
 * The script validates the model response against the strict schema in
 * `src/data/research.ts`, diffs it against `research/baseline.json`, and only
 * writes accepted (verified) `add` / `update` claims. The full proposal is
 * written to `research/pending.json` and `research/pending.md` for review.
 * When nothing has changed, the baseline file is left byte-for-byte identical
 * so the scheduled workflow can skip opening a pull request.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  ALLOWED_SOURCE_HOSTS,
  RESEARCH_CATEGORIES,
  RESEARCH_CATEGORY_LABELS,
  RESEARCH_RESPONSE_SCHEMA,
  SOURCE_HOST_HINT,
  type ResearchAction,
  type ResearchBaseline,
  type ResearchCategory,
  type ResearchChange,
  type ResearchClaim,
  type ResearchPendingReport,
  type ResearchSource,
} from '../src/data/research.ts';

const ROOT = process.cwd();
const BASELINE_PATH = path.join(ROOT, 'research', 'baseline.json');
const PENDING_JSON_PATH = path.join(ROOT, 'research', 'pending.json');
const PENDING_MD_PATH = path.join(ROOT, 'research', 'pending.md');

const TODAY = new Date().toISOString().slice(0, 10);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const CLAIM_ID = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const MODEL_NAME = /^[a-z0-9][a-z0-9._-]*$/i;

const CLAIM_KEYS = new Set([
  'id',
  'category',
  'label',
  'value',
  'unit',
  'asOf',
  'status',
  'source',
  'methodology',
]);
const SOURCE_KEYS = new Set(['title', 'url', 'publisher', 'publishedAt']);
const BASELINE_KEYS = new Set(['schemaVersion', 'updatedAt', 'claims']);
const RESPONSE_KEYS = new Set(['claims']);

interface CliOptions {
  categories: ResearchCategory[];
  dryRun: boolean;
  help: boolean;
}

const sleep = (milliseconds: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });

function fail(message: string): never {
  throw new Error(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertExactKeys(
  value: Record<string, unknown>,
  allowed: Set<string>,
  label: string
): void {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) fail(`${label} contains an unexpected field: "${key}".`);
  }
}

function assertString(
  value: unknown,
  label: string,
  { min = 1, max = 240 }: { min?: number; max?: number } = {}
): string {
  if (typeof value !== 'string') fail(`${label} must be a string.`);
  const trimmed = value.trim();
  if (trimmed.length < min) fail(`${label} is empty or too short.`);
  if (trimmed.length > max) fail(`${label} is longer than ${max} characters.`);
  return trimmed;
}

function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function assertDate(value: unknown, label: string): string {
  if (typeof value !== 'string' || !isIsoDate(value)) {
    fail(`${label} must be a real calendar date in YYYY-MM-DD form.`);
  }
  if (value > TODAY) fail(`${label} cannot be later than today (${TODAY}).`);
  return value;
}

function isAllowedHost(hostname: string): boolean {
  const normalised = hostname.toLowerCase().replace(/^www\./, '');
  return ALLOWED_SOURCE_HOSTS.some(
    (domain) => normalised === domain || normalised.endsWith(`.${domain}`)
  );
}

function parseSource(raw: unknown, claimId: string): ResearchSource {
  if (!isRecord(raw)) fail(`${claimId}: source must be an object.`);
  assertExactKeys(raw, SOURCE_KEYS, `${claimId}: source`);

  const title = assertString(raw.title, `${claimId}: source.title`, { max: 160 });
  const publisher = assertString(raw.publisher, `${claimId}: source.publisher`, { max: 120 });
  const urlText = assertString(raw.url, `${claimId}: source.url`, { max: 500 });

  let url: URL;
  try {
    url = new URL(urlText);
  } catch {
    fail(`${claimId}: source.url is not a valid URL.`);
  }
  if (url.protocol !== 'https:') {
    fail(`${claimId}: source.url must use https.`);
  }
  if (!isAllowedHost(url.hostname)) {
    fail(
      `${claimId}: source host "${url.hostname}" is not on the approved list. ` +
        `Use one of: ${SOURCE_HOST_HINT}.`
    );
  }

  const source: ResearchSource = { title, url: url.toString(), publisher };
  if (raw.publishedAt !== undefined) {
    source.publishedAt = assertDate(raw.publishedAt, `${claimId}: source.publishedAt`);
  }
  return source;
}

function parseClaim(raw: unknown, expectedCategory?: ResearchCategory): ResearchClaim {
  if (!isRecord(raw)) fail('Each claim must be a JSON object.');
  const id = assertString(raw.id, 'claim.id', { max: 80 });
  if (!CLAIM_ID.test(id)) {
    fail(
      `Claim id "${id}" must be lowercase dot or hyphen separated, ` +
        'for example argentina.caps.'
    );
  }
  assertExactKeys(raw, CLAIM_KEYS, `Claim "${id}"`);

  const category = raw.category;
  if (
    typeof category !== 'string' ||
    !(RESEARCH_CATEGORIES as readonly string[]).includes(category)
  ) {
    fail(`Claim "${id}" has an unknown category.`);
  }
  if (expectedCategory && category !== expectedCategory) {
    fail(`Claim "${id}" is in category "${category}" but "${expectedCategory}" was requested.`);
  }

  const label = assertString(raw.label, `${id}: label`, { max: 120 });
  const value = assertString(raw.value, `${id}: value`, { max: 160 });
  const asOf = assertDate(raw.asOf, `${id}: asOf`);

  const status = raw.status;
  if (status !== 'verified' && status !== 'needs-review') {
    fail(`${id}: status must be "verified" or "needs-review".`);
  }

  const source = parseSource(raw.source, id);
  if (source.publishedAt && source.publishedAt > asOf) {
    fail(`${id}: source.publishedAt cannot be later than asOf.`);
  }

  const claim: ResearchClaim = {
    id,
    category: category as ResearchCategory,
    label,
    value,
    asOf,
    status,
    source,
  };

  if (raw.unit !== undefined) {
    claim.unit = assertString(raw.unit, `${id}: unit`, { max: 40 });
  }
  if (raw.methodology !== undefined) {
    claim.methodology = assertString(raw.methodology, `${id}: methodology`, { max: 240 });
  }

  return claim;
}

function parseBaseline(raw: unknown): ResearchBaseline {
  if (!isRecord(raw)) fail('research/baseline.json must contain a JSON object.');
  assertExactKeys(raw, BASELINE_KEYS, 'Baseline');
  if (raw.schemaVersion !== 1) fail('Baseline schemaVersion must be 1.');
  const updatedAt = assertDate(raw.updatedAt, 'Baseline updatedAt');
  if (!Array.isArray(raw.claims)) fail('Baseline claims must be an array.');

  const ids = new Set<string>();
  const claims = raw.claims.map((claim) => {
    const parsed = parseClaim(claim);
    if (ids.has(parsed.id)) fail(`Baseline contains a duplicate claim id: ${parsed.id}.`);
    ids.add(parsed.id);
    return parsed;
  });

  return { schemaVersion: 1, updatedAt, claims };
}

function parseModelResponse(text: string, category: ResearchCategory): ResearchClaim[] {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (!fenced) {
      fail('The model did not return parseable JSON.');
    }
    try {
      json = JSON.parse(fenced[1]);
    } catch {
      fail('The model returned malformed JSON.');
    }
  }

  if (!isRecord(json)) fail('The model response must be a JSON object.');
  assertExactKeys(json, RESPONSE_KEYS, 'Model response');
  if (!Array.isArray(json.claims)) fail('The model response must contain a claims array.');
  if (json.claims.length > 12) fail('The model returned more than 12 claims for one category.');

  const ids = new Set<string>();
  return json.claims.map((claim) => {
    const parsed = parseClaim(claim, category);
    if (ids.has(parsed.id)) {
      fail(`The model returned duplicate claim id "${parsed.id}".`);
    }
    ids.add(parsed.id);
    return parsed;
  });
}

function buildPrompt(
  category: ResearchCategory,
  baselineClaims: ResearchClaim[],
  attempt: number,
  previousError?: string
): string {
  const label = RESEARCH_CATEGORY_LABELS[category];
  const categoryInstructions =
    category === 'football-news'
      ? 'Return only material, record-changing news from the last 30 days. Do not include transfer rumours, previews, opinion pieces or unconfirmed reports. If nothing qualifies, return an empty claims array.'
      : 'Re-check every known fact below and return it with the same id and the current value. Only then add a small number of genuinely new, material facts. If a known fact has not changed, return it unchanged.';

  return [
    'You are the research desk for "Messi Legacy V2", a documentary exhibition about Lionel Messi.',
    `Today is ${TODAY}.`,
    `Research category: ${label} (${category}).`,
    '',
    'Known facts to re-check (JSON):',
    JSON.stringify(baselineClaims, null, 2),
    '',
    'Instructions:',
    categoryInstructions,
    `- Use Google Search and cite one direct https source per claim from this list: ${SOURCE_HOST_HINT}.`,
    '- Prefer primary sources: FIFA, AFA, CONMEBOL, CONCACAF, UEFA, the clubs, the leagues and official player pages.',
    '- A claim is "verified" only when a source directly states it. Otherwise mark it "needs-review".',
    '- Keep `value` as a concise string. Put the unit in `unit`. Do not add commentary to either field.',
    '- `asOf` is the date on which the value was true (YYYY-MM-DD), not the date you retrieved it.',
    '- Never invent a figure, a trophy, a date or a source. Never cite the same page for a fact it does not state.',
    '- If a fact cannot be verified, leave it out rather than guessing.',
    '- Return JSON only, matching the supplied schema. No markdown fences, no prose.',
    attempt > 1 && previousError
      ? `\nThe previous response was rejected: ${previousError}\nCorrect that problem and return valid JSON.`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function researchCategory(
  ai: GoogleGenAI,
  model: string,
  category: ResearchCategory,
  baselineClaims: ResearchClaim[]
): Promise<ResearchClaim[]> {
  let previousError: string | undefined;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const response = await ai.models.generateContent({
      model,
      contents: buildPrompt(category, baselineClaims, attempt, previousError),
      config: {
        responseMimeType: 'application/json',
        responseSchema: RESEARCH_RESPONSE_SCHEMA,
        temperature: 0.1,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    if (!text || !text.trim()) {
      previousError = 'the response was empty';
      continue;
    }

    try {
      return parseModelResponse(text, category);
    } catch (error) {
      previousError = error instanceof Error ? error.message : String(error);
      if (attempt === 2) {
        fail(`Gemini response for "${category}" failed validation: ${previousError}`);
      }
      console.warn(`  Retrying "${category}" after a schema error: ${previousError}`);
      await sleep(1200);
    }
  }

  return [];
}

function normaliseValue(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function sameValue(a: ResearchClaim, b: ResearchClaim): boolean {
  return (
    normaliseValue(a.value) === normaliseValue(b.value) &&
    normaliseValue(a.unit ?? '') === normaliseValue(b.unit ?? '')
  );
}

function diffClaims(
  baseline: ResearchBaseline,
  proposals: ResearchClaim[],
  categories: ResearchCategory[],
  warnings: string[]
): ResearchChange[] {
  const currentById = new Map(baseline.claims.map((claim) => [claim.id, claim]));
  const seen = new Set<string>();
  const changes: ResearchChange[] = [];

  for (const proposed of proposals) {
    if (seen.has(proposed.id)) {
      fail(`Two categories returned the same claim id: ${proposed.id}.`);
    }
    seen.add(proposed.id);

    const current = currentById.get(proposed.id);
    if (!current) {
      const accepted = proposed.status === 'verified';
      changes.push({
        action: accepted ? 'add' : 'review',
        accepted,
        id: proposed.id,
        category: proposed.category,
        label: proposed.label,
        current: null,
        proposed,
        reason: accepted
          ? 'New verified fact, not present in the baseline.'
          : 'New fact marked needs-review; left out of the baseline.',
      });
      continue;
    }

    if (current.category !== proposed.category) {
      changes.push({
        action: 'conflict',
        accepted: false,
        id: proposed.id,
        category: proposed.category,
        label: proposed.label,
        current,
        proposed,
        reason: `Category mismatch: baseline has "${current.category}", proposal has "${proposed.category}".`,
      });
      continue;
    }

    if (sameValue(current, proposed)) {
      changes.push({
        action: 'unchanged',
        accepted: false,
        id: proposed.id,
        category: proposed.category,
        label: proposed.label,
        current,
        proposed,
        reason: 'Value matches the baseline.',
      });
      continue;
    }

    const accepted = proposed.status === 'verified';
    changes.push({
      action: accepted ? 'update' : 'conflict',
      accepted,
      id: proposed.id,
      category: proposed.category,
      label: proposed.label,
      current,
      proposed,
      reason: accepted
        ? 'Verified value differs from the baseline.'
        : 'Proposed value is marked needs-review; baseline left unchanged.',
    });
  }

  for (const claim of baseline.claims) {
    if (categories.includes(claim.category) && !seen.has(claim.id)) {
      changes.push({
        action: 'missing',
        accepted: false,
        id: claim.id,
        category: claim.category,
        label: claim.label,
        current: claim,
        proposed: null,
        reason: 'The model did not return this baseline fact.',
      });
      warnings.push(`Missing from model response: ${claim.id}. Baseline kept.`);
    }
  }

  return changes;
}

function emptyCounts(): Record<ResearchAction, number> {
  return {
    add: 0,
    update: 0,
    conflict: 0,
    review: 0,
    unchanged: 0,
    missing: 0,
  };
}

function applyAcceptedChanges(
  baseline: ResearchBaseline,
  changes: ResearchChange[],
  acceptedAt: string
): ResearchBaseline {
  const accepted = changes.filter(
    (change) => change.accepted && change.proposed && (change.action === 'add' || change.action === 'update')
  );
  if (accepted.length === 0) return baseline;

  const claims = [...baseline.claims];
  for (const change of accepted) {
    const proposed = change.proposed;
    if (!proposed) continue;
    const index = claims.findIndex((claim) => claim.id === proposed.id);
    if (index === -1) claims.push(proposed);
    else claims[index] = proposed;
  }

  return { schemaVersion: 1, updatedAt: acceptedAt, claims };
}

function markdownEscape(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function renderMarkdown(report: ResearchPendingReport): string {
  const lines: string[] = [
    `# Messi research proposal — ${TODAY}`,
    '',
    `Model: \`${report.model}\` · Categories: ${report.categories
      .map((category) => RESEARCH_CATEGORY_LABELS[category])
      .join(', ')}`,
    '',
    '## Summary',
    '',
    '| Action | Count |',
    '| --- | ---: |',
    ...(Object.keys(report.counts) as ResearchAction[]).map(
      (action) => `| ${action} | ${report.counts[action]} |`
    ),
    '',
    'Only **verified** `add` and `update` claims are written to `research/baseline.json`.',
    '`review`, `conflict` and `missing` entries are kept out of the baseline until a person checks them.',
    '',
    '## Proposed changes',
    '',
    '| Action | Claim | Current | Proposed | Status | Source |',
    '| --- | --- | --- | --- | --- | --- |',
  ];

  const changed = report.changes.filter((change) => change.action !== 'unchanged');
  if (changed.length === 0) {
    lines.push('| — | No changes | — | — | — | — |');
  } else {
    for (const change of changed) {
      const current = change.current
        ? `${change.current.value}${change.current.unit ? ` ${change.current.unit}` : ''}`
        : '—';
      const proposed = change.proposed
        ? `${change.proposed.value}${change.proposed.unit ? ` ${change.proposed.unit}` : ''}`
        : '—';
      const source = change.proposed?.source
        ? `[${markdownEscape(change.proposed.source.publisher)}](${change.proposed.source.url})`
        : change.current?.source
          ? `[${markdownEscape(change.current.source.publisher)}](${change.current.source.url})`
          : '—';
      lines.push(
        `| ${change.action} | ${markdownEscape(change.label)}<br>\`${change.id}\` | ${markdownEscape(
          current
        )} | ${markdownEscape(proposed)} | ${change.proposed?.status ?? '—'} | ${source} |`
      );
    }
  }

  if (report.warnings.length > 0) {
    lines.push('', '## Warnings', '');
    for (const warning of report.warnings) lines.push(`- ${warning}`);
  }

  lines.push(
    '',
    '## Review notes',
    '',
    '- Check that each source directly supports the proposed value, not a different season or competition.',
    '- This pipeline never edits chapter prose. If a baseline value is accepted, update `src/data/chapters.ts` in the same review if the visible copy repeats it.',
    '- Regenerate with `npm run research:messi`; nothing is published automatically.',
    ''
  );

  return lines.join('\n');
}

function parseArgs(argv: string[]): CliOptions {
  let category = 'all';
  let dryRun = false;
  let help = false;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--help' || argument === '-h') {
      help = true;
    } else if (argument === '--dry-run') {
      dryRun = true;
    } else if (argument === '--category') {
      const next = argv[index + 1];
      if (!next) fail('--category requires a value.');
      category = next;
      index += 1;
    } else if (argument.startsWith('--category=')) {
      category = argument.slice('--category='.length);
    } else {
      fail(`Unknown argument: ${argument}. Use --help for usage.`);
    }
  }

  if (category === 'all') {
    return { categories: [...RESEARCH_CATEGORIES], dryRun, help };
  }

  if (!(RESEARCH_CATEGORIES as readonly string[]).includes(category)) {
    fail(
      `Unknown category "${category}". Choose one of: all, ${RESEARCH_CATEGORIES.join(', ')}.`
    );
  }

  return { categories: [category as ResearchCategory], dryRun, help };
}

function printHelp(): void {
  console.log(
    [
      'Messi Legacy V2 — optional research refresh',
      '',
      'Usage:',
      '  npm run research:messi',
      '  npm run research:messi -- --category=inter-miami',
      '  npm run research:messi -- --dry-run',
      '',
      'Environment:',
      '  GEMINI_API_KEY   required; put it in .env.local or GitHub Secrets',
      '  GEMINI_MODEL     optional; defaults to gemini-2.5-flash',
      '',
      'Categories:',
      `  all (default), ${RESEARCH_CATEGORIES.join(', ')}`,
      '',
      'Writes:',
      '  research/baseline.json  only when verified values change',
      '  research/pending.json   full review proposal (gitignored)',
      '  research/pending.md     human-readable review proposal (gitignored)',
      '',
    ].join('\n')
  );
}

async function readBaseline(): Promise<ResearchBaseline> {
  let raw: string;
  try {
    raw = await readFile(BASELINE_PATH, 'utf8');
  } catch {
    fail(`Could not read ${path.relative(ROOT, BASELINE_PATH)}.`);
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    fail('research/baseline.json is not valid JSON.');
  }
  return parseBaseline(json);
}

async function run(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  dotenv.config({ path: path.join(ROOT, '.env.local'), quiet: true });

  if (process.env.VITE_GEMINI_API_KEY) {
    fail(
      'VITE_GEMINI_API_KEY is set. Never expose a Gemini key through a VITE_* variable; ' +
        'use GEMINI_API_KEY in .env.local or a GitHub secret.'
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    fail(
      'GEMINI_API_KEY is not set. Add it to .env.local (never commit it) ' +
        'or configure the GEMINI_API_KEY GitHub secret.'
    );
  }

  const configuredModel = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  if (!MODEL_NAME.test(configuredModel)) {
    fail('GEMINI_MODEL contains unexpected characters.');
  }

  const baseline = await readBaseline();
  const baselineById = new Map(baseline.claims.map((claim) => [claim.id, claim]));

  console.log(`Messi research · ${TODAY}`);
  console.log(`Model: ${configuredModel}`);
  console.log(`Categories: ${options.categories.join(', ')}`);
  console.log(`Baseline: ${baseline.claims.length} claims, updated ${baseline.updatedAt}`);
  if (options.dryRun) console.log('Dry run: no files will be written.');

  const ai = new GoogleGenAI({ apiKey });
  const proposals: ResearchClaim[] = [];
  const warnings: string[] = [];

  for (const category of options.categories) {
    const categoryBaseline = baseline.claims.filter((claim) => claim.category === category);
    console.log(`\nResearching ${RESEARCH_CATEGORY_LABELS[category]}…`);
    const claims = await researchCategory(ai, configuredModel, category, categoryBaseline);
    console.log(`  ${claims.length} claim(s) returned.`);
    proposals.push(...claims);
  }

  const changes = diffClaims(baseline, proposals, options.categories, warnings);
  const counts = emptyCounts();
  for (const change of changes) counts[change.action] += 1;

  const report: ResearchPendingReport = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    model: configuredModel,
    categories: options.categories,
    counts,
    changes,
    warnings,
  };

  const nextBaseline = applyAcceptedChanges(baseline, changes, TODAY);
  const accepted = changes.filter((change) => change.accepted);

  console.log('\nResult');
  console.log(
    `  add ${counts.add} · update ${counts.update} · conflict ${counts.conflict} · ` +
      `review ${counts.review} · unchanged ${counts.unchanged} · missing ${counts.missing}`
  );

  if (options.dryRun) {
    console.log('Dry run complete; no files written.');
    return;
  }

  await mkdir(path.join(ROOT, 'research'), { recursive: true });
  await writeFile(PENDING_JSON_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  await writeFile(PENDING_MD_PATH, renderMarkdown(report), 'utf8');

  if (accepted.length > 0) {
    await writeFile(BASELINE_PATH, `${JSON.stringify(nextBaseline, null, 2)}\n`, 'utf8');
    console.log(
      `Baseline updated with ${accepted.length} accepted change(s); ` +
        'review the git diff before committing.'
    );
  } else {
    console.log('Baseline unchanged: no verified additions or updates.');
  }

  console.log('Review proposal: research/pending.md');
}

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\nResearch refresh failed: ${message}`);
  process.exitCode = 1;
});
