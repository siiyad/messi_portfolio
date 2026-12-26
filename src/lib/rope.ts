/**
 * Shared hanging-rope maths for the carousel and its SVG path.
 *
 * The curve is a smooth inverted bell rather than a true catenary: it is cheap
 * to evaluate every frame and reads correctly at exhibition scale. Cards are
 * tilted from the derivative so they appear to hang from the rope.
 */
export function getRopePoint(
  x: number,
  viewportWidth: number,
  sag: number,
  ropeBaseY: number
): { y: number; slope: number; angleDeg: number } {
  const width = Math.max(viewportWidth, 600);
  const centre = width / 2;
  const span = width * 0.58;
  const u = (x - centre) / span;
  const factor = 1 / (1 + 1.25 * u * u);
  const y = ropeBaseY + sag * factor;
  const dFactorDu = (-2.5 * u) / Math.pow(1 + 1.25 * u * u, 2);
  const dyDx = sag * dFactorDu * (1 / span);
  const angleRad = Math.atan(dyDx);

  return { y, slope: dyDx, angleDeg: (angleRad * 180) / Math.PI * 0.82 };
}

export function generateRopeSvgPath(
  viewportWidth: number,
  sag: number,
  ropeBaseY: number,
  padding = 160,
  steps = 90
): string {
  const width = Math.max(viewportWidth, 600);
  const startX = -padding;
  const endX = viewportWidth + padding;
  const step = (endX - startX) / steps;
  let path = '';

  for (let index = 0; index <= steps; index += 1) {
    const x = startX + index * step;
    const { y } = getRopePoint(x, width, sag, ropeBaseY);
    path += `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)} `;
  }

  return path.trim();
}
