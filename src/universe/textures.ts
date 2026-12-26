import * as THREE from 'three';
import type { WorldPalette } from './types';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not acquire 2D canvas context for procedural texture.');
  return [canvas, ctx];
}

/**
 * Generates a realistic mowed football pitch texture with white regulation markings.
 * Disposed cleanly by callers when a world unmounts.
 */
export function createPitchTexture(palette: WorldPalette): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1536);

  // Base mowed stripes
  const stripeCount = 16;
  const stripeH = canvas.height / stripeCount;
  for (let i = 0; i < stripeCount; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? palette.pitchDark : palette.pitchLight;
    ctx.fillRect(0, i * stripeH, canvas.width, stripeH + 1);
  }

  // Subtle organic turf grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 6500; i += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.fillRect(x, y, 2, 5);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.045)';
  for (let i = 0; i < 5500; i += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.fillRect(x, y, 2, 4);
  }

  // Chalk pitch markings
  ctx.strokeStyle = 'rgba(248, 248, 242, 0.88)';
  ctx.lineWidth = 5;
  const padX = 76;
  const padY = 92;
  const w = canvas.width - padX * 2;
  const h = canvas.height - padY * 2;

  ctx.strokeRect(padX, padY, w, h);

  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(padX, canvas.height / 2);
  ctx.lineTo(padX + w, canvas.height / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(248, 248, 242, 0.92)';
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 8, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes & goal areas (top & bottom)
  const penW = 490;
  const penH = 205;
  const goalW = 240;
  const goalH = 72;
  ctx.strokeRect((canvas.width - penW) / 2, padY, penW, penH);
  ctx.strokeRect((canvas.width - goalW) / 2, padY, goalW, goalH);
  ctx.strokeRect((canvas.width - penW) / 2, padY + h - penH, penW, penH);
  ctx.strokeRect((canvas.width - goalW) / 2, padY + h - goalH, goalW, goalH);

  // Penalty arcs & spots
  ctx.beginPath();
  ctx.arc(canvas.width / 2, padY + 145, 92, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(canvas.width / 2, padY + h - 145, 92, 1.22 * Math.PI, 1.78 * Math.PI);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an accurate soccer-ball Voronoi panel atlas on an equirectangular sphere map
 * using the 12 vertices of a regular icosahedron so panels form 12 pentagons + 20 hexagons!
 */
export function createFootballTextures(accentHex: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;
  const [colCanvas, colCtx] = makeCanvas(width, height);
  const [bumpCanvas, bumpCtx] = makeCanvas(width, height);
  const [roughCanvas, roughCtx] = makeCanvas(width, height);

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts: Array<[number, number, number]> = [
    [0, 1, phi],
    [0, -1, phi],
    [0, 1, -phi],
    [0, -1, -phi],
    [1, phi, 0],
    [-1, phi, 0],
    [1, -phi, 0],
    [-1, -phi, 0],
    [phi, 0, 1],
    [-phi, 0, 1],
    [phi, 0, -1],
    [-phi, 0, -1],
  ];

  // Normalize the 12 pentagon centers
  const pentCenters = rawVerts.map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l] as const;
  });

  // Also compute the 20 hexagon centers (centroids of icosahedron faces)
  const hexCenters: Array<[number, number, number]> = [];
  for (let i = 0; i < 12; i += 1) {
    for (let j = i + 1; j < 12; j += 1) {
      const dij = Math.hypot(
        pentCenters[i][0] - pentCenters[j][0],
        pentCenters[i][1] - pentCenters[j][1],
        pentCenters[i][2] - pentCenters[j][2]
      );
      if (dij > 1.2) continue;
      for (let k = j + 1; k < 12; k += 1) {
        const dik = Math.hypot(
          pentCenters[i][0] - pentCenters[k][0],
          pentCenters[i][1] - pentCenters[k][1],
          pentCenters[i][2] - pentCenters[k][2]
        );
        const djk = Math.hypot(
          pentCenters[j][0] - pentCenters[k][0],
          pentCenters[j][1] - pentCenters[k][1],
          pentCenters[j][2] - pentCenters[k][2]
        );
        if (dik <= 1.2 && djk <= 1.2) {
          const cx = pentCenters[i][0] + pentCenters[j][0] + pentCenters[k][0];
          const cy = pentCenters[i][1] + pentCenters[j][1] + pentCenters[k][1];
          const cz = pentCenters[i][2] + pentCenters[j][2] + pentCenters[k][2];
          const l = Math.hypot(cx, cy, cz);
          hexCenters.push([cx / l, cy / l, cz / l]);
        }
      }
    }
  }

  const allSeeds = [
    ...pentCenters.map((c) => ({ c, isPent: true })),
    ...hexCenters.map((c) => ({ c, isPent: false })),
  ];

  const colImg = colCtx.createImageData(width, height);
  const bumpImg = bumpCtx.createImageData(width, height);
  const roughImg = roughCtx.createImageData(width, height);

  const accent = new THREE.Color(accentHex);
  const aR = Math.round(accent.r * 255);
  const aG = Math.round(accent.g * 255);
  const aB = Math.round(accent.b * 255);

  for (let py = 0; py < height; py += 1) {
    const v = py / (height - 1);
    const theta = v * Math.PI;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    for (let px = 0; px < width; px += 1) {
      const u = px / (width - 1);
      const lambda = u * Math.PI * 2;
      const sx = sinT * Math.cos(lambda);
      const sy = cosT;
      const sz = sinT * Math.sin(lambda);

      let best1 = -2;
      let best2 = -2;
      let bestIsPent = false;

      for (let s = 0; s < allSeeds.length; s += 1) {
        const seed = allSeeds[s];
        const dot = sx * seed.c[0] + sy * seed.c[1] + sz * seed.c[2];
        if (dot > best1) {
          best2 = best1;
          best1 = dot;
          bestIsPent = seed.isPent;
        } else if (dot > best2) {
          best2 = dot;
        }
      }

      const seamDist = best1 - best2;
      const idx = (py * width + px) * 4;
      const grain = (Math.sin(px * 1.9) * Math.cos(py * 2.1) + 1) * 0.5;

      if (seamDist < 0.011) {
        // Stitched recessed seam with subtle club accent
        const mix = seamDist < 0.0045 ? 0 : 0.45;
        colImg.data[idx] = Math.round(18 * (1 - mix) + aR * mix);
        colImg.data[idx + 1] = Math.round(20 * (1 - mix) + aG * mix);
        colImg.data[idx + 2] = Math.round(24 * (1 - mix) + aB * mix);
        colImg.data[idx + 3] = 255;

        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = 35;
        bumpImg.data[idx + 3] = 255;

        roughImg.data[idx] = roughImg.data[idx + 1] = roughImg.data[idx + 2] = 235;
        roughImg.data[idx + 3] = 255;
      } else {
        const edgeBevel = Math.min(1, (seamDist - 0.011) / 0.025);
        if (bestIsPent) {
          // Dark matte-leather pentagon panel with subtle club glint border
          const border = seamDist < 0.024 ? 0.22 : 0;
          colImg.data[idx] = Math.round(22 + grain * 8 + border * (aR - 22));
          colImg.data[idx + 1] = Math.round(25 + grain * 8 + border * (aG - 25));
          colImg.data[idx + 2] = Math.round(31 + grain * 9 + border * (aB - 31));
          colImg.data[idx + 3] = 255;

          const rVal = Math.round(115 + grain * 24);
          roughImg.data[idx] = roughImg.data[idx + 1] = roughImg.data[idx + 2] = rVal;
          roughImg.data[idx + 3] = 255;
        } else {
          // Warm ivory stitched hexagon leather panel
          const shade = 236 - grain * 10;
          colImg.data[idx] = Math.round(shade);
          colImg.data[idx + 1] = Math.round(shade - 2);
          colImg.data[idx + 2] = Math.round(shade - 8);
          colImg.data[idx + 3] = 255;

          const rVal = Math.round(86 + grain * 22);
          roughImg.data[idx] = roughImg.data[idx + 1] = roughImg.data[idx + 2] = rVal;
          roughImg.data[idx + 3] = 255;
        }

        const bVal = Math.round(125 + edgeBevel * 115 - grain * 16);
        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = bVal;
        bumpImg.data[idx + 3] = 255;
      }
    }
  }

  colCtx.putImageData(colImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates an LED stadium ribbon texture with sharp typographic banner text.
 */
export function createLedBannerTexture(
  text: string,
  colorA: string,
  colorB: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(2048, 128);
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, colorA);
  grad.addColorStop(0.5, colorB);
  grad.addColorStop(1, colorA);
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, 10);
  ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

  // Flip horizontally because the inner stadium ribbon cylinder renders BackSide
  ctx.save();
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);

  ctx.font = '700 46px "DM Sans", Arial, sans-serif';
  ctx.fillStyle = '#f9fafc';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const repeated = `${text}    ✦    ${text}    ✦    `;
  ctx.fillText(repeated, 24, canvas.height / 2 + 2);
  ctx.restore();

  // Fine LED scanline dot matrix feel
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < canvas.height; y += 6) {
    ctx.fillRect(0, y, canvas.width, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a delicate diamond football goal net texture with alpha transparency.
 */
export function createNetTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(244, 246, 248, 0.72)';
  ctx.lineWidth = 3;

  const step = 32;
  for (let i = -256; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2.2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Subtle brushed stone / travertine floor texture for the trophy & jersey museum plinth.
 */
export function createMuseumFloorTexture(darkHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = darkHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile seams
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle terrazzo mineral flecks
  for (let i = 0; i < 1600; i += 1) {
    const a = 0.02 + Math.random() * 0.04;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.4})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 4, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

/**
 * Generates an editorial plaque texture for the 3D Timeline arches and trophy plinths.
 */
export function createYearBadgeTexture(year: string, accent: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = 'rgba(10, 12, 18, 0.88)';
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 8);
  ctx.fillRect(0, 152, 512, 8);

  ctx.fillStyle = '#f8f6f1';
  ctx.font = '400 94px "Instrument Serif", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(year, 256, 86);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
