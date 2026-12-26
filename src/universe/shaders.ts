import * as THREE from 'three';

/**
 * Procedural atmospheric sky dome shader matching each club's time-of-day mood
 * (Argentina daylight sky & sun halo, Barcelona twilight, PSG Paris night, Miami sunset).
 */
export function createSkyDomeMaterial(
  topColor: string,
  midColor: string,
  horizonColor: string,
  sunPos: [number, number, number],
  sunColor: string
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(topColor) },
      uMidColor: { value: new THREE.Color(midColor) },
      uHorizonColor: { value: new THREE.Color(horizonColor) },
      uSunColor: { value: new THREE.Color(sunColor) },
      uSunDir: { value: new THREE.Vector3(...sunPos).normalize() },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uTime;
      varying vec3 vWorldPos;

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.34, h));
        sky = mix(sky, uTopColor, smoothstep(0.28, 0.92, h));

        // Subtle atmospheric horizon band
        float band = pow(1.0 - abs(dir.y), 6.0) * 0.16;
        sky += uSunColor * band;

        // Soft solar / lunar glow disc
        float sunDot = max(dot(dir, uSunDir), 0.0);
        float sunGlow = pow(sunDot, 22.0) * 0.34 + pow(sunDot, 180.0) * 0.65;
        sky += uSunColor * sunGlow;

        // Subtle high-altitude veil
        float shimmer = sin(dir.x * 6.0 + uTime * 0.05) * cos(dir.z * 5.0 - uTime * 0.04);
        sky += uMidColor * shimmer * 0.015 * smoothstep(0.15, 0.7, h);

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

/**
 * Custom GLSL energy-gate shimmer shader used inside the 4 chapter portals.
 * Keeps motion refined, architectural and low GPU cost.
 */
export function createPortalGateMaterial(
  colorA: string,
  colorB: string
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uTime: { value: 0 },
      uActive: { value: 0.25 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uTime;
      uniform float uActive;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv - 0.5;
        float dist = length(p * vec2(1.0, 0.78));
        float edge = smoothstep(0.28, 0.52, max(abs(p.x) * 1.1, abs(p.y) * 1.0));
        float ripple = sin(dist * 24.0 - uTime * 2.1) * 0.5 + 0.5;
        float sweep = smoothstep(0.0, 1.0, sin(vUv.y * 10.0 - uTime * 1.4) * 0.5 + 0.5);

        vec3 col = mix(uColorA, uColorB, vUv.y * 0.7 + ripple * 0.3);
        float alpha = (edge * (0.48 + uActive * 0.42)) + sweep * (0.04 + uActive * 0.14);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
      }
    `,
  });
}

/**
 * Volumetric floodlight cone shader for soft stadium atmosphere without expensive post-FX.
 */
export function createLightBeamMaterial(color: string, opacity = 0.09): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.06, vUv.y);
        float edgeSoft = pow(abs(dot(vNormalView, vViewDir)), 1.6);
        float alpha = verticalFade * edgeSoft * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
