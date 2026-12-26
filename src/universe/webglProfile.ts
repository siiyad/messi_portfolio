import type { DeviceProfile, QualityPreference } from './types';

interface WebGLProbeResult {
  ok: boolean;
  reason: string;
  webglVersion: string;
  rendererName: string;
  maxTextureSize: number;
  isSoftwareRenderer: boolean;
}

let cachedProbe: WebGLProbeResult | null = null;

export function probeWebGLSupport(): WebGLProbeResult {
  if (cachedProbe) return cachedProbe;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      ok: false,
      reason: 'Server / non-browser environment',
      webglVersion: 'none',
      rendererName: 'none',
      maxTextureSize: 0,
      isSoftwareRenderer: false,
    };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) as WebGL2RenderingContext | null;
    const gl1 = gl2
      ? null
      : (canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) as WebGLRenderingContext | null);
    const gl = gl2 || gl1;

    if (!gl) {
      cachedProbe = {
        ok: false,
        reason: 'WebGL is unavailable or disabled in this browser.',
        webglVersion: 'none',
        rendererName: 'unavailable',
        maxTextureSize: 0,
        isSoftwareRenderer: false,
      };
      return cachedProbe;
    }

    const webglVersion = gl2 ? 'WebGL 2.0' : 'WebGL 1.0';
    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048);
    let rendererName = 'GPU WebGL Renderer';

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      rendererName = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || rendererName);
    }

    const isSoftwareRenderer = /swiftshader|llvmpipe|software|mesa offscreen|subzero/i.test(
      rendererName
    );

    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();

    cachedProbe = {
      ok: true,
      reason: isSoftwareRenderer
        ? `Software WebGL renderer detected (${rendererName}). Running adaptive low-performance profile.`
        : `${webglVersion} hardware acceleration ready.`,
      webglVersion,
      rendererName,
      maxTextureSize,
      isSoftwareRenderer,
    };
    return cachedProbe;
  } catch (error) {
    cachedProbe = {
      ok: false,
      reason: error instanceof Error ? error.message : 'WebGL initialization probe failed.',
      webglVersion: 'none',
      rendererName: 'error',
      maxTextureSize: 0,
      isSoftwareRenderer: false,
    };
    return cachedProbe;
  }
}

export function detectDeviceProfile(preference: QualityPreference = 'auto'): DeviceProfile {
  const probe = probeWebGLSupport();

  if (preference === 'fallback') {
    return {
      tier: 'fallback',
      webglSupported: probe.ok,
      webglVersion: probe.webglVersion,
      rendererName: probe.rendererName,
      maxTextureSize: probe.maxTextureSize,
      isSoftwareRenderer: probe.isSoftwareRenderer,
      dpr: [1, 1],
      shadows: false,
      shadowMapSize: 0,
      seatCount: 0,
      particleCount: 0,
      pixelRatioCap: 1,
      antialias: false,
      enableShaders: false,
      reason: 'Accessible 2D mode selected by visitor.',
    };
  }

  if (!probe.ok) {
    return {
      tier: 'fallback',
      webglSupported: false,
      webglVersion: probe.webglVersion,
      rendererName: probe.rendererName,
      maxTextureSize: probe.maxTextureSize,
      isSoftwareRenderer: false,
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

  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const cores = typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency ?? 4) : 4;
  const memory =
    typeof navigator !== 'undefined'
      ? ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8)
      : 8;
  const isCoarse =
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false)
      : false;

  let tier: DeviceProfile['tier'] = 'desktop';
  if (preference === 'high') {
    tier = 'desktop';
  } else if (preference === 'balanced') {
    tier = 'tablet';
  } else if (preference === 'lite') {
    tier = 'mobile';
  } else {
    if (width < 768 || (isCoarse && width < 960)) {
      tier = 'mobile';
    } else if (probe.isSoftwareRenderer || width < 1180 || cores <= 3 || memory <= 4) {
      // Software renderers on desktop viewports use balanced tablet geometry rather than stripped mobile
      tier = 'tablet';
    } else {
      tier = 'desktop';
    }
  }

  if (tier === 'desktop') {
    const cap = Math.min(window.devicePixelRatio || 1, 1.75);
    return {
      tier,
      webglSupported: true,
      webglVersion: probe.webglVersion,
      rendererName: probe.rendererName,
      maxTextureSize: probe.maxTextureSize,
      isSoftwareRenderer: probe.isSoftwareRenderer,
      dpr: [1, cap],
      shadows: true,
      shadowMapSize: 1024,
      seatCount: 2040,
      particleCount: 120,
      pixelRatioCap: cap,
      antialias: true,
      enableShaders: true,
      reason: probe.reason,
    };
  }

  if (tier === 'tablet') {
    const cap = Math.min(window.devicePixelRatio || 1, 1.35);
    return {
      tier,
      webglSupported: true,
      webglVersion: probe.webglVersion,
      rendererName: probe.rendererName,
      maxTextureSize: probe.maxTextureSize,
      isSoftwareRenderer: probe.isSoftwareRenderer,
      dpr: [1, cap],
      shadows: !probe.isSoftwareRenderer,
      shadowMapSize: probe.isSoftwareRenderer ? 0 : 512,
      seatCount: probe.isSoftwareRenderer ? 840 : 1080,
      particleCount: probe.isSoftwareRenderer ? 44 : 68,
      pixelRatioCap: cap,
      antialias: true,
      enableShaders: true,
      reason: probe.reason,
    };
  }

  return {
    tier: 'mobile',
    webglSupported: true,
    webglVersion: probe.webglVersion,
    rendererName: probe.rendererName,
    maxTextureSize: probe.maxTextureSize,
    isSoftwareRenderer: probe.isSoftwareRenderer,
    dpr: [1, 1],
    shadows: false,
    shadowMapSize: 0,
    seatCount: 520,
    particleCount: 28,
    pixelRatioCap: 1,
    antialias: false,
    enableShaders: true,
    reason: probe.isSoftwareRenderer ? probe.reason : 'Mobile / lite adaptive profile.',
  };
}
