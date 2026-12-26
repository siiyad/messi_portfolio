/**
 * Verify every canonical media entry against the file on disk.
 *
 * Checks:
 *  - the file and poster exist under `public/`
 *  - the recorded byte size and sha256 prefix match
 *  - WebP intrinsic dimensions match the manifest
 *  - ids and sources are unique
 *  - the video audit agrees on duration, dimensions and silent playback
 *
 * Run with `npm run verify:media`.
 */

import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { IMAGES } from '../src/data/media/images.ts';
import { VIDEOS } from '../src/data/media/videos.ts';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

interface VideoAuditAsset {
  file: string;
  durationSeconds: number;
  width: number;
  height: number;
  hasAudio: boolean;
}

interface VideoAudit {
  assets: VideoAuditAsset[];
}

function fail(message: string): never {
  throw new Error(message);
}

function publicPath(url: string): string {
  const clean = url.replace(/^\/+/, '').split('?')[0];
  if (!clean) fail(`Invalid public asset URL: ${url}`);
  return path.join(PUBLIC_DIR, clean);
}

function sha256(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

function readWebpDimensions(buffer: Buffer): { width: number; height: number } {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    fail('not a RIFF/WEBP file');
  }

  const fourcc = buffer.toString('ascii', 12, 16);
  if (fourcc === 'VP8X') {
    const width = 1 + buffer.readUIntLE(24, 3);
    const height = 1 + buffer.readUIntLE(27, 3);
    return { width, height };
  }

  if (fourcc === 'VP8L') {
    if (buffer[20] !== 0x2f) fail('invalid VP8L signature');
    const bits = buffer.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }

  if (fourcc === 'VP8 ') {
    if (buffer[23] !== 0x9d || buffer[24] !== 0x01 || buffer[25] !== 0x2a) {
      fail('invalid VP8 start code');
    }
    return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  }

  fail(`unsupported WebP chunk: ${fourcc}`);
}

async function verifyFile(
  label: string,
  url: string,
  expected: { bytes?: number; sha256Prefix?: string; width?: number; height?: number }
): Promise<number> {
  const file = publicPath(url);
  let buffer: Buffer;
  try {
    buffer = await readFile(file);
  } catch {
    fail(`${label}: missing file ${path.relative(ROOT, file)}`);
  }

  const info = await stat(file);
  if (expected.bytes !== undefined && info.size !== expected.bytes) {
    fail(`${label}: byte size ${info.size} does not match manifest ${expected.bytes}`);
  }

  const digest = sha256(buffer);
  if (expected.sha256Prefix && !digest.startsWith(expected.sha256Prefix)) {
    fail(
      `${label}: sha256 ${digest.slice(0, 12)} does not match manifest ${expected.sha256Prefix}`
    );
  }

  if (expected.width !== undefined || expected.height !== undefined) {
    const dimensions = readWebpDimensions(buffer);
    if (dimensions.width !== expected.width || dimensions.height !== expected.height) {
      fail(
        `${label}: dimensions ${dimensions.width}x${dimensions.height} do not match ` +
          `manifest ${expected.width}x${expected.height}`
      );
    }
  }

  return info.size;
}

async function main(): Promise<void> {
  const imageIds = new Set<string>();
  const imageSources = new Set<string>();
  let imageBytes = 0;

  for (const image of IMAGES) {
    if (imageIds.has(image.id)) fail(`Duplicate image id: ${image.id}`);
    imageIds.add(image.id);
    if (imageSources.has(image.src)) fail(`Duplicate image source: ${image.src}`);
    imageSources.add(image.src);

    imageBytes += await verifyFile(`Image ${image.id}`, image.src, {
      bytes: image.bytes,
      sha256Prefix: image.sha256Prefix,
      width: image.width,
      height: image.height,
    });
  }

  const videoIds = new Set<string>();
  const videoSources = new Set<string>();
  let videoBytes = 0;

  const auditRaw = await readFile(path.join(ROOT, 'research', 'video-audit.json'), 'utf8');
  const audit = JSON.parse(auditRaw) as VideoAudit;
  const auditByFile = new Map(audit.assets.map((asset) => [asset.file, asset]));

  for (const video of VIDEOS) {
    if (videoIds.has(video.id)) fail(`Duplicate video id: ${video.id}`);
    videoIds.add(video.id);
    if (videoSources.has(video.src)) fail(`Duplicate video source: ${video.src}`);
    videoSources.add(video.src);

    videoBytes += await verifyFile(`Video ${video.id}`, video.src, {
      sha256Prefix: video.sha256Prefix,
    });
    await verifyFile(`Poster ${video.id}`, video.poster, {});

    const clean = video.src.replace(/^\/+/, '');
    const audited = auditByFile.get(clean);
    if (!audited) fail(`Video ${video.id}: not present in research/video-audit.json`);
    if (Math.abs(audited.durationSeconds - video.duration) > 0.05) {
      fail(
        `Video ${video.id}: duration ${video.duration}s does not match audit ${audited.durationSeconds}s`
      );
    }
    if (audited.width !== video.width || audited.height !== video.height) {
      fail(
        `Video ${video.id}: dimensions ${video.width}x${video.height} do not match audit ` +
          `${audited.width}x${audited.height}`
      );
    }
    if (audited.hasAudio !== video.hasAudio) {
      fail(`Video ${video.id}: audio flag does not match the audit.`);
    }
  }

  console.log('Media verification passed.');
  console.log(
    `  ${IMAGES.length} photographs · ${(imageBytes / 1024 / 1024).toFixed(2)} MB`
  );
  console.log(
    `  ${VIDEOS.length} videos · ${(videoBytes / 1024 / 1024).toFixed(2)} MB · ` +
      `${VIDEOS.length} posters`
  );

  for (const chapter of ['argentina', 'barcelona', 'psg', 'inter-miami'] as const) {
    const images = IMAGES.filter((image) => image.chapter === chapter).length;
    const videos = VIDEOS.filter((video) => video.chapter === chapter).length;
    console.log(`  ${chapter}: ${images} photographs, ${videos} videos`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
