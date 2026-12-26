import type { DeviceProfile, QualityPreference } from './types';

let cachedProbe: { ok: boolean; reason: string; maxTextureSize: number; renderer: string } | null = null;

function probeWebGLSupport(): { ok: boolean; reason: string; maxTextureSize: number; renderer: string } {
  if (cachedProbe) return cachedProbe;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { ok: false, reason: 'SSR environment', maxTextureSize: 0, renderer: '' };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) as WebGLRenderingContext | null);

    if (!gl) {
      cachedProbe = { ok: false, reason: 'WebGL unavailable in browser', maxTextureSize: 0, renderer: '' };
      return cachedProbe;
    }

    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048);
    let renderer = '';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
    }

    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();

    if (/swiftshader|llvmpipe|software/i.test(renderer) && maxTextureSize <= 2048) {
      cachedProbe = {
        ok: true,
        reason: `Software renderer detected (${renderer})`,
        maxTextureSize,
        renderer,
      };
      return cachedProbe;
    }

    cachedProbe = { ok: true, reason: 'WebGL ready', maxTextureSize, renderer };
    return cachedProbe;
  } catch (error) {
    cachedProbe = {
      ok: false,
      reason: error instanceof Error ? error.message : 'WebGL probe failed',
      maxTextureSize: 0,
      renderer: '',
    };
    return cachedProbe;
  }
}

export function detectDeviceProfile(preference: QualityPreference = 'auto'): DeviceProfile {
  if (preference === 'fallback') {
    return {
      tier: 'fallback',
      webglSupported: true,
      dpr: [1, 1],
      shadows: false,
      shadowMapSize: 0,
      seatCount: 0,
      particleCount: 0,
      pixelRatioCap: 1,
      antialias: false,
      enableShaders: false,
      reason: '2D accessible view selected by visitor',
    };
  }

  const probe = probeWebGLSupport();
  if (!probe.ok) {
    return {
      tier: 'fallback',
      webglSupported: false,
      dpr: [1, 1],
      shadows: false,
      shadowMapSize: 0,
      seatCount: 0,
      particleCount: 0,
      pixelRatioCap: 1,
      antialias: false,
      enableShaders: false,
      reason: probe.reason,
    };
  }

  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const isCoarse = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false;
  const isSoftware = /swiftshader|llvmpipe|software/i.test(probe.renderer);

  let tier: DeviceProfile['tier'] = 'desktop';
  if (preference === 'high') {
    tier = 'desktop';
  } else if (preference === 'balanced') {
    tier = 'tablet';
  } else if (preference === 'lite') {
    tier = 'mobile';
  } else {
    if (isSoftware || (cores <= 2 && memory <= 2)) {
      tier = 'mobile';
    } else if (width < 768 || (isCoarse && width < 960)) {
      tier = 'mobile';
    } else if (width < 1180 || cores <= 4 || memory <= 4) {
      tier = 'tablet';
    } else {
      tier = 'desktop';
    }
  }

  if (tier === 'desktop') {
    return {
      tier,
      webglSupported: true,
      dpr: [1, Math.min(window.devicePixelRatio || 1, 1.75)],
      shadows: true,
      shadowMapSize: 1024,
      seatCount: 1680,
      particleCount: 110,
      pixelRatioCap: 1.75,
      antialias: true,
      enableShaders: true,
      reason: probe.reason,
    };
  }

  if (tier === 'tablet') {
    return {
      tier,
      webglSupported: true,
      dpr: [1, Math.min(window.devicePixelRatio || 1, 1.35)],
      shadows: true,
      shadowMapSize: 512,
      seatCount: 920,
      particleCount: 60,
      pixelRatioCap: 1.35,
      antialias: true,
      enableShaders: true,
      reason: probe.reason,
    };
  }

  return {
    tier: 'mobile',
    webglSupported: true,
    dpr: [1, 1],
    shadows: false,
    shadowMapSize: 0,
    seatCount: 440,
    particleCount: 28,
    pixelRatioCap: 1,
    antialias: false,
    enableShaders: true,
    reason: isSoftware ? probe.reason : 'Mobile / lite performance profile',
  };
}
