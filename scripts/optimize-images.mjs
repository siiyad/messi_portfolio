// One-off asset optimization (run with: node scripts/optimize-images.mjs)
import sharp from 'sharp';
import { statSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'public/images';

const jobs = [
  // 1024x1024 source shown at 44-48px in the navbar -> 128px is plenty (2x DPR)
  { in: 'messi_head_avatar_1791395513045.jpg', out: 'messi_head_avatar.webp', width: 128, quality: 82 },
  // 1024x1024 source shown at 32-128px -> 256px covers 2x on the largest
  { in: 'goat_emblem_clean.png', out: 'goat_emblem.webp', width: 256, quality: 82 },
  // Portrait is displayed at <= 100vh tall; 1200px source is right, just re-encode
  { in: 'hero_portrait_clean.png', out: 'hero_portrait.webp', width: 896, quality: 80 },
  { in: 'hero_silhouette_clean.png', out: 'hero_silhouette.webp', width: 640, quality: 80 },
];

for (const job of jobs) {
  const from = join(dir, job.in);
  const to = join(dir, job.out);
  await sharp(from)
    .resize({ width: job.width, withoutEnlargement: true })
    .webp({ quality: job.quality, effort: 6 })
    .toFile(to);
  console.log(
    `${job.in}  ${(statSync(from).size / 1024).toFixed(0)} KB  ->  ${job.out}  ${(statSync(to).size / 1024).toFixed(1)} KB`
  );
}
