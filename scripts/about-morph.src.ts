/**
 * about-morph — React-free port of React Bits Pro "about-13" (WebGL word morph).
 *
 * Source: .tmp/about-13/tw/components/about-13.tsx (React + motion + three).
 * Only `createMorph` and its shader are ported here; no React, no motion.
 *
 * DOM contract
 *   - `root` holds N elements with `[data-morph-word]`. Their text is the morph
 *     alphabet; the page owns their layout/visibility (invisible, stacked cells).
 *   - the module appends `<canvas aria-hidden>` to `root`, absolute + inset:0,
 *     100% x 100%, pointer-events:none. It only ever reads the sizers' text and
 *     computed font (family / weight / size / letter-spacing / direction).
 *   - ink colour = root's computed `color`; tint = inherited CSS variable
 *     `--morph-tint` (falls back to #ffffff). Nothing is hard-coded.
 *
 * Behaviour
 *   - auto-advances every 3.6 s; morph timing is the original's
 *     (DURATION 1.1 / STAGGER 0.25 / TRAVEL 0.5 / GOO 0.1 / SWELL 0.02 /
 *     SOFTNESS 0.8 / ZOOM 0.04 / TINT 0.45).
 *   - runs only while the root intersects the viewport and the document is
 *     visible; `setHeld(true)` pauses the auto-advance (manual goTo still morphs).
 *   - `prefers-reduced-motion: reduce` -> static word 0, no animation, the
 *     onIndex(0) callback fires immediately at mount.
 *   - ResizeObserver + document.fonts.ready rebuild the glyph atlas.
 *
 * Deviations from the source (all deliberate):
 *   - glyph advances are measured with canvas 2D `measureText` instead of DOM
 *     Range client rects (the sizers are invisible/stacked, and CJK needs the
 *     real font metrics); the atlas is rasterised with that same font.
 *   - the canvas covers the root box and glyphs are laid out from the sizers'
 *     own boxes (inline start, letter-spacing, line-box baseline), so the canvas
 *     ink coincides with the DOM text instead of being centred/scaled.
 *   - tint / dark-surface detection (FLASH_DARK / FLASH_LIGHT, surfaceIsDark)
 *     is replaced by the `--morph-tint` CSS variable.
 */
import * as THREE from "./vendor/three.module.js";

export interface AboutMorphHandle {
  /** Morph to word `i` (clamped, rounded); no-op when already there. */
  goTo(i: number): void;
  /** Hold (true) or release (false) the 3.6 s auto-advance. */
  setHeld(v: boolean): void;
  /** Re-read CSS colours, re-measure the root and wake the loop. */
  sync(): void;
  /** Dispose every GPU resource, drop all listeners and remove the canvas. */
  destroy(): void;
}

export interface AboutMorphOptions {
  /** Fired whenever a word becomes active, including the initial index. */
  onIndex?: (index: number) => void;
}

interface Glyph {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  ax: number;
  ay: number;
  u: number;
  v: number;
  du: number;
  dv: number;
}

interface WordField {
  glyphs: Glyph[];
  texture: THREE.DataTexture | null;
  left: number;
  right: number;
  depth: number;
}

interface Part {
  text: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Cell {
  parts: Part[];
  left: number;
  top: number;
  right: number;
  bottom: number;
  ax: number;
  ay: number;
}

interface PairPlan {
  pairs: Int16Array;
  taken: Uint8Array;
}

const INTERVAL = 3.6;
const DURATION = 1.1;
const STAGGER = 0.25;
const TRAVEL = 0.5;
const GOO = 0.1;
const SWELL = 0.02;
const SOFTNESS = 0.8;
const ZOOM = 0.04;
const TINT = 0.45;
const MAX_GLYPHS = 64;
const DEFAULT_TINT = "#ffffff";

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const visit = (side: "A" | "B", row: number): string => `
  for (int i = 0; i < ${MAX_GLYPHS}; i++) {
    if (i >= uCount${side}) break;
    vec4 r = uRect${side}[i];
    vec2 q = (p - r.xy) / r.zw;
    if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) continue;
    vec4 m = texelFetch(uGlyphs, ivec2(i, ${row}), 0);
    vec4 g = texelFetch(uGlyphs, ivec2(i, ${row + 1}), 0);
    vec2 f = textureLod(uAtlas${side}, m.xy + q * m.zw, 0.0).rg;
    float v = mix(f.r, f.g, g.y) * g.x + g.z;
    d${side} = min(d${side}, v);
    float k = exp(-max(v, 0.0) / uBand);
    w${side} += k;
    a${side} += k * g.w;
  }
`;

const fragmentShader = `
uniform sampler2D uAtlasA;
uniform sampler2D uAtlasB;
uniform sampler2D uGlyphs;
uniform vec4 uRectA[${MAX_GLYPHS}];
uniform vec4 uRectB[${MAX_GLYPHS}];
uniform int uCountA;
uniform int uCountB;
uniform float uCap;
uniform float uGoo;
uniform float uSwell;
uniform float uBand;
uniform vec2 uSize;
uniform vec3 uInk;
uniform float uInkAlpha;
uniform vec3 uTint;
uniform float uTintAmount;
varying vec2 vUv;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float dA = uCap;
  float wA = 0.0;
  float aA = 0.0;
  float dB = uCap;
  float wB = 0.0;
  float aB = 0.0;
  ${visit("A", 0)}
  ${visit("B", 2)}
  aA = wA > 0.0 ? aA / wA : 0.0;
  aB = wB > 0.0 ? aB / wB : 0.0;
  float act = mix(aA, aB, smoothstep(-uBand, uBand, dA - dB));
  float d = smin(dA, dB, max(uGoo * act, 0.0001)) - uSwell * act;
  float aa = max(fwidth(d), 0.0001) * 0.7;
  float alpha = clamp(0.5 - d / (2.0 * aa), 0.0, 1.0);
  vec3 color = mix(uInk, uTint, clamp(uTintAmount * act * act, 0.0, 1.0));
  float coverage = alpha * uInkAlpha;
  gl_FragColor = vec4(color * coverage, coverage);
}
`;

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const smooth = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

const ramp = (from: number, to: number, value: number): number => {
  const x = clamp((value - from) / (to - from), 0, 1);
  return x * x * (3 - 2 * x);
};

const splitGraphemes = (value: string): string[] => {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
};

/** Felzenszwalb & Huttenlocher squared Euclidean distance transform (in place). */
const edt = (grid: Float64Array, width: number, height: number): void => {
  const n = Math.max(width, height);
  const f = new Float64Array(n);
  const z = new Float64Array(n + 1);
  const v = new Uint16Array(n);
  const pass = (offset: number, stride: number, length: number): void => {
    for (let q = 0; q < length; q++) f[q] = grid[offset + q * stride];
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    let k = 0;
    for (let q = 1; q < length; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < length; q++) {
      while (z[k + 1] < q) k++;
      const r = q - v[k];
      grid[offset + q * stride] = f[v[k]] + r * r;
    }
  };
  for (let x = 0; x < width; x++) pass(x, width, height);
  for (let y = 0; y < height; y++) pass(y * width, 1, width);
};

const boxBlur = (src: Float32Array, width: number, height: number, radius: number): Float32Array => {
  const r = Math.max(1, Math.round(radius));
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const norm = 1 / (2 * r + 1);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += src[row + clamp(k, 0, width - 1)];
    for (let x = 0; x < width; x++) {
      tmp[row + x] = sum * norm;
      sum += src[row + Math.min(width - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += tmp[clamp(k, 0, height - 1) * width + x];
    for (let y = 0; y < height; y++) {
      out[y * width + x] = sum * norm;
      sum += tmp[Math.min(height - 1, y + r + 1) * width + x] - tmp[Math.max(0, y - r) * width + x];
    }
  }
  return out;
};

/** Two signed distance fields (sharp + blurred) packed as RG half floats. */
const signedField = (alpha: Uint8ClampedArray, width: number, height: number, scale: number): Float32Array => {
  const size = width * height;
  const outer = new Float64Array(size);
  const inner = new Float64Array(size);
  for (let i = 0; i < size; i++) {
    const a = alpha[i * 4 + 3] / 255;
    if (a >= 1) {
      outer[i] = 0;
      inner[i] = 1e20;
    } else if (a <= 0) {
      outer[i] = 1e20;
      inner[i] = 0;
    } else {
      const d = 0.5 - a;
      outer[i] = d > 0 ? d * d : 0;
      inner[i] = d < 0 ? d * d : 0;
    }
  }
  edt(outer, width, height);
  edt(inner, width, height);
  const out = new Float32Array(size);
  for (let i = 0; i < size; i++) out[i] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / scale;
  return out;
};

/** Sequence alignment of identical graphemes between the outgoing/incoming word. */
const pairUp = (a: Glyph[], b: Glyph[], reach: number): PairPlan => {
  const n = a.length;
  const m = b.length;
  const stride = m + 1;
  const length = new Int16Array((n + 1) * stride);
  const cost = new Float32Array((n + 1) * stride);
  const choice = new Uint8Array((n + 1) * stride);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const at = i * stride + j;
      let bestLength = length[at + stride];
      let bestCost = cost[at + stride];
      let best = 0;
      if (length[at + 1] > bestLength || (length[at + 1] === bestLength && cost[at + 1] < bestCost)) {
        bestLength = length[at + 1];
        bestCost = cost[at + 1];
        best = 1;
      }
      if (a[i].text === b[j].text && Math.abs(a[i].ax - b[j].ax) <= reach) {
        const nextLength = length[at + stride + 1] + 1;
        const nextCost = cost[at + stride + 1] + Math.abs(a[i].ax - b[j].ax);
        if (nextLength > bestLength || (nextLength === bestLength && nextCost < bestCost)) {
          bestLength = nextLength;
          bestCost = nextCost;
          best = 2;
        }
      }
      length[at] = bestLength;
      cost[at] = bestCost;
      choice[at] = best;
    }
  }
  const pairs = new Int16Array(n).fill(-1);
  const taken = new Uint8Array(m);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    const pick = choice[i * stride + j];
    if (pick === 2) {
      pairs[i] = j;
      taken[j] = 1;
      i++;
      j++;
    } else if (pick === 0) i++;
    else j++;
  }
  return { pairs, taken };
};

function createMorph(root: HTMLElement, options: AboutMorphOptions): AboutMorphHandle | null {
  const doc = root.ownerDocument;
  const view = doc.defaultView ?? window;
  const sizers = (): HTMLElement[] => Array.from(root.querySelectorAll<HTMLElement>("[data-morph-word]"));
  if (sizers().length === 0) return null;

  const report = (index: number): void => {
    root.setAttribute("data-active", String(index));
    options.onIndex?.(index);
  };

  const canvas = doc.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none";

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false });
  } catch {
    return null;
  }
  if (!renderer.capabilities.isWebGL2) {
    renderer.dispose();
    return null;
  }

  const wasStatic = view.getComputedStyle(root).position === "static";
  if (wasStatic) root.style.position = "relative";
  root.appendChild(canvas);
  root.classList.add("is-live");
  renderer.setClearColor(0x000000, 0);

  const now = (): number => view.performance.now() / 1000;
  let reduced = view.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const mask = doc.createElement("canvas");
  const mctx = mask.getContext("2d", { willReadFrequently: true });
  const probe = doc.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const limit = Math.max(512, Math.min(4096, renderer.capabilities.maxTextureSize));

  const far = THREE.DataUtils.toHalfFloat(4000);
  const empty = new THREE.DataTexture(new Uint16Array([far, far]), 1, 1, THREE.RGFormat, THREE.HalfFloatType);
  empty.needsUpdate = true;
  const glyphData = new Float32Array(MAX_GLYPHS * 4 * 4);
  const glyphTexture = new THREE.DataTexture(glyphData, MAX_GLYPHS, 4, THREE.RGBAFormat, THREE.FloatType);
  glyphTexture.magFilter = THREE.NearestFilter;
  glyphTexture.minFilter = THREE.NearestFilter;
  glyphTexture.generateMipmaps = false;
  glyphTexture.needsUpdate = true;
  const slots = (): THREE.Vector4[] => Array.from({ length: MAX_GLYPHS }, () => new THREE.Vector4(0, 0, 1, 1));
  const uniforms = {
    uAtlasA: { value: empty as THREE.Texture },
    uAtlasB: { value: empty as THREE.Texture },
    uGlyphs: { value: glyphTexture },
    uRectA: { value: slots() },
    uRectB: { value: slots() },
    uCountA: { value: 0 },
    uCountB: { value: 0 },
    uCap: { value: 8 },
    uGoo: { value: 8 },
    uSwell: { value: 2 },
    uBand: { value: 4 },
    uSize: { value: new THREE.Vector2(1, 1) },
    uInk: { value: new THREE.Color(1, 1, 1) },
    uInkAlpha: { value: 1 },
    uTint: { value: new THREE.Color(1, 0.4, 0.2) },
    uTintAmount: { value: TINT },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  material.blending = THREE.CustomBlending;
  material.blendSrc = THREE.OneFactor;
  material.blendDst = THREE.OneMinusSrcAlphaFactor;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let words: WordField[] = [];
  let fieldKey = "";
  let generation = 0;
  let planKey = "";
  let plan: PairPlan | null = null;
  let width = 1;
  let height = 1;
  let ratio = 1;
  let fontPx = 16;
  let cap = 8;
  let rtl = false;
  let current = 0;
  let target = 0;
  let from = -1;
  let morphAt = -1;
  let lastSwitch = 0;
  let raf = 0;
  let timer = 0;
  let visible = false;
  let started = false;
  let held = false;
  let wasHeld = false;
  let hidden = doc.hidden;
  let destroyed = false;
  let lost = false;

  /** Resolve any CSS colour string through the 2D canvas (alpha included). */
  const readColor = (value: string | null | undefined): [number, number, number, number] | null => {
    if (!probe || !value) return null;
    const raw = value.trim();
    if (!raw) return null;
    probe.fillStyle = "#000000";
    probe.fillStyle = raw;
    const applied = probe.fillStyle;
    probe.fillStyle = "#ffffff";
    probe.fillStyle = raw;
    if (probe.fillStyle !== applied) return null;
    probe.clearRect(0, 0, 1, 1);
    probe.fillRect(0, 0, 1, 1);
    const data = probe.getImageData(0, 0, 1, 1).data;
    return [data[0] / 255, data[1] / 255, data[2] / 255, data[3] / 255];
  };

  const colours = (): void => {
    const style = view.getComputedStyle(root);
    const ink = readColor(style.color) ?? [1, 1, 1, 1];
    uniforms.uInk.value.setRGB(ink[0], ink[1], ink[2], THREE.LinearSRGBColorSpace);
    uniforms.uInkAlpha.value = ink[3];
    const tintVar = style.getPropertyValue("--morph-tint").trim();
    const tint = readColor(tintVar || DEFAULT_TINT) ?? readColor(DEFAULT_TINT) ?? [1, 1, 1, 1];
    uniforms.uTint.value.setRGB(tint[0], tint[1], tint[2], THREE.LinearSRGBColorSpace);
  };

  /**
   * Canvas-2D layout of one word in the canvas' own coordinate space.
   * x follows the sizer's inline start + letter-spacing, y the sizer's line box
   * (half-leading + font ascent), so the ink lands where the DOM text sits.
   */
  const layoutParts = (
    sizer: HTMLElement,
    font: string,
    ascent: number,
    descent: number,
    spacing: number,
    originX: number,
    baseline: number,
    boxWidth: number,
  ): { parts: Part[]; width: number } => {
    const parts: Part[] = [];
    const text = (sizer.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!mctx || !text) return { parts, width: 0 };
    mctx.font = font;
    const graphemes = splitGraphemes(text);
    const advances = graphemes.map((glyph) => mctx.measureText(glyph).width);
    let total = 0;
    for (let i = 0; i < graphemes.length; i++) total += advances[i] + spacing;
    const top = baseline - ascent;
    const bottom = baseline + descent;
    let x = rtl ? originX + boxWidth : originX;
    for (let i = 0; i < graphemes.length; i++) {
      if (rtl) x -= advances[i];
      if (/\S/.test(graphemes[i])) {
        parts.push({ text: graphemes[i], left: x, right: x + advances[i], top, bottom });
      }
      if (rtl) x -= spacing;
      else x += advances[i] + spacing;
    }
    return { parts, width: total };
  };

  /** Pack one word into atlas cells; glyph coordinates stay in design space. */
  const rasterize = (parts: Part[], font: string, ascent: number): WordField => {
    const field: WordField = { glyphs: [], texture: null, left: 0, right: 0, depth: 1 };
    if (!mctx || parts.length === 0) return field;
    const margin = Math.ceil(fontPx * 0.25);
    const size = Math.ceil(parts.length / MAX_GLYPHS);
    const cells: Cell[] = [];
    for (let i = 0; i < parts.length; i += size) {
      const group = parts.slice(i, i + size);
      cells.push({
        parts: group,
        left: Math.min(...group.map((part) => part.left)),
        top: Math.min(...group.map((part) => part.top)),
        right: Math.max(...group.map((part) => part.right)),
        bottom: Math.max(...group.map((part) => part.bottom)),
        ax: 0,
        ay: 0,
      });
    }
    const row = limit / ratio;
    let x = 0;
    let y = 0;
    let line = 0;
    let atlasWidth = 0;
    for (const cell of cells) {
      const w = cell.right - cell.left + margin * 2;
      const h = cell.bottom - cell.top + margin * 2;
      if (x > 0 && x + w > row) {
        x = 0;
        y += line;
        line = 0;
      }
      cell.ax = x;
      cell.ay = y;
      x += w;
      line = Math.max(line, h);
      atlasWidth = Math.max(atlasWidth, x);
    }
    const atlasHeight = y + line;
    const r = ratio * Math.min(1, limit / Math.max(1, atlasWidth * ratio), limit / Math.max(1, atlasHeight * ratio));
    const cw = Math.max(1, Math.ceil(atlasWidth * r));
    const ch = Math.max(1, Math.ceil(atlasHeight * r));
    mask.width = cw;
    mask.height = ch;
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, cw, ch);
    mctx.setTransform(r, 0, 0, r, 0, 0);
    mctx.font = font;
    mctx.fillStyle = "#fff";
    mctx.textBaseline = "alphabetic";
    for (const cell of cells) {
      for (const part of cell.parts) {
        mctx.fillText(part.text, cell.ax + margin + part.left - cell.left, cell.ay + margin + part.top - cell.top + ascent);
      }
    }
    const sharp = signedField(mctx.getImageData(0, 0, cw, ch).data, cw, ch, r);
    const ceiling = margin * 0.92;
    let depth = 1;
    for (let i = 0; i < sharp.length; i++) {
      if (-sharp[i] > depth) depth = -sharp[i];
      if (sharp[i] > ceiling) sharp[i] = ceiling;
    }
    const radius = Math.max(1, fontPx * r * 0.05);
    const soft = boxBlur(boxBlur(boxBlur(sharp, cw, ch, radius), cw, ch, radius), cw, ch, radius);
    const data = new Uint16Array(cw * ch * 2);
    for (let i = 0; i < cw * ch; i++) {
      data[i * 2] = THREE.DataUtils.toHalfFloat(sharp[i]);
      data[i * 2 + 1] = THREE.DataUtils.toHalfFloat(soft[i]);
    }
    const texture = new THREE.DataTexture(data, cw, ch, THREE.RGFormat, THREE.HalfFloatType);
    texture.flipY = false;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    field.texture = texture;
    field.depth = depth;
    field.left = Math.min(...cells.map((cell) => cell.left));
    field.right = Math.max(...cells.map((cell) => cell.right));
    field.glyphs = cells.map((cell) => {
      const w = cell.right - cell.left + margin * 2;
      const h = cell.bottom - cell.top + margin * 2;
      return {
        text: cell.parts.map((part) => part.text).join(""),
        x: cell.left - margin,
        y: cell.top - margin,
        w,
        h,
        cx: (cell.left + cell.right) / 2,
        ax: rtl ? cell.right : cell.left,
        ay: cell.top,
        u: (cell.ax * r) / cw,
        v: (cell.ay * r) / ch,
        du: (w * r) / cw,
        dv: (h * r) / ch,
      };
    });
    return field;
  };

  const build = (force: boolean): void => {
    const rect = root.getBoundingClientRect();
    const rootStyle = view.getComputedStyle(root);
    const nodes = sizers();
    if (nodes.length === 0) return;
    const sizerStyle = view.getComputedStyle(nodes[0]);
    const nextPx = parseFloat(sizerStyle.fontSize) || parseFloat(rootStyle.fontSize) || 16;
    const nextRatio = Math.min(view.devicePixelRatio || 1, 2);
    const nextWidth = Math.max(1, rect.width);
    const nextHeight = Math.max(1, rect.height);
    const family = sizerStyle.fontFamily || rootStyle.fontFamily;
    const weight = sizerStyle.fontWeight || "400";
    const slant = sizerStyle.fontStyle || "normal";
    const font = `${slant} ${weight} ${nextPx}px ${family}`;
    const spacing = parseFloat(sizerStyle.letterSpacing) || 0;
    const boxes = nodes.map((node) => node.getBoundingClientRect());
    const key = [
      nextWidth.toFixed(1),
      nextHeight.toFixed(1),
      nextRatio,
      font,
      spacing,
      sizerStyle.direction,
      boxes
        .map((box) => [box.left - rect.left, box.top - rect.top, box.width, box.height].map((value) => value.toFixed(2)).join(","))
        .join(";"),
      nodes.map((node) => (node.textContent ?? "").replace(/\s+/g, " ").trim()).join("|"),
    ].join("|");
    if (!force && key === fieldKey) return;
    fieldKey = key;
    generation++;
    width = nextWidth;
    height = nextHeight;
    ratio = nextRatio;
    fontPx = nextPx;
    rtl = sizerStyle.direction === "rtl";
    renderer.setPixelRatio(1);
    renderer.setSize(Math.max(1, Math.round(width * ratio)), Math.max(1, Math.round(height * ratio)), false);
    uniforms.uSize.value.set(width, height);
    for (const word of words) word.texture?.dispose();
    words = [];
    if (!mctx) return;
    mctx.font = font;
    const metrics = mctx.measureText("国Hxg");
    const ascent = metrics.fontBoundingBoxAscent || fontPx * 0.88;
    const descent = metrics.fontBoundingBoxDescent || fontPx * 0.12;
    const lineHeight = parseFloat(sizerStyle.lineHeight) || ascent + descent;
    const halfLeading = (lineHeight - (ascent + descent)) / 2;
    cap = Math.ceil(fontPx * 0.25) * 0.92;
    const measured = nodes.map((node, i) => {
      const box = boxes[i];
      return layoutParts(
        node,
        font,
        ascent,
        descent,
        spacing,
        box.left - rect.left,
        box.top - rect.top + halfLeading + ascent,
        box.width,
      );
    });
    words = measured.map((entry) => rasterize(entry.parts, font, ascent));
  };

  const wordAt = (index: number): WordField | null => {
    if (words.length === 0) return null;
    return words[((index % words.length) + words.length) % words.length];
  };

  const carry = (value: number, low: number, high: number, toLow: number, toHigh: number): number => {
    const span = high - low;
    return span > 0.001 ? toLow + ((value - low) / span) * (toHigh - toLow) : (toLow + toHigh) / 2;
  };

  const along = (word: WordField, x: number): number => {
    const span = word.right - word.left;
    const u = span > 0.001 ? clamp((x - word.left) / span, 0, 1) : 0.5;
    return rtl ? 1 - u : u;
  };

  const progress = (u: number, t: number): number => smooth((t - u * STAGGER) / (1 - STAGGER));

  const write = (row: number, index: number, glyph: Glyph, scale: number, a: number, b: number, act: number): void => {
    const uv = (row * MAX_GLYPHS + index) * 4;
    glyphData[uv] = glyph.u;
    glyphData[uv + 1] = glyph.v;
    glyphData[uv + 2] = glyph.du;
    glyphData[uv + 3] = glyph.dv;
    const state = uv + MAX_GLYPHS * 4;
    glyphData[state] = scale;
    glyphData[state + 1] = a;
    glyphData[state + 2] = b;
    glyphData[state + 3] = act;
  };

  const put = (slot: THREE.Vector4, glyph: Glyph, dx: number, dy: number, scale: number): void => {
    const mx = width / 2;
    const my = height / 2;
    slot.set(mx + (glyph.x + dx - mx) * scale, my + (glyph.y + dy - my) * scale, glyph.w * scale, glyph.h * scale);
  };

  const layout = (a: WordField | null, b: WordField | null, t: number): void => {
    if (a && b) {
      const key = generation + ":" + from + ":" + target;
      if (key !== planKey) {
        planKey = key;
        plan = pairUp(a.glyphs, b.glyphs, fontPx * 2.5);
      }
    } else plan = null;
    let countA = 0;
    if (a) {
      const reach = a.depth * 1.12 + 0.5;
      for (let i = 0; i < a.glyphs.length && countA < MAX_GLYPHS; i++) {
        const glyph = a.glyphs[i];
        const j = plan && b ? plan.pairs[i] : -1;
        const partner = j >= 0 && b ? b.glyphs[j] : null;
        if (partner && b) {
          const p = progress((along(a, glyph.cx) + along(b, partner.cx)) / 2, t);
          put(uniforms.uRectA.value[countA], glyph, (partner.ax - glyph.ax) * p, (partner.ay - glyph.ay) * p, 1);
          write(0, countA, glyph, 1, 0, 0, Math.sin(Math.PI * p) * 0.35);
        } else {
          const e = ramp(0, 0.62, progress(along(a, glyph.cx), t));
          const dx = b ? (carry(glyph.cx, a.left, a.right, b.left, b.right) - glyph.cx) * TRAVEL * e : 0;
          const scale = 1 + ZOOM * e;
          put(uniforms.uRectA.value[countA], glyph, dx, 0, scale);
          write(0, countA, glyph, scale, ramp(0, 0.6, e) * SOFTNESS, reach * Math.pow(e, 1.25), Math.sin(Math.PI * e));
        }
        countA++;
      }
    }
    let countB = 0;
    if (b) {
      const reach = b.depth * 1.12 + 0.5;
      for (let j = 0; j < b.glyphs.length && countB < MAX_GLYPHS; j++) {
        if (plan && plan.taken[j]) continue;
        const glyph = b.glyphs[j];
        const p = progress(along(b, glyph.cx), t);
        const e = a ? ramp(0.38, 1, p) : p;
        const rest = 1 - e;
        const dx = a ? (carry(glyph.cx, b.left, b.right, a.left, a.right) - glyph.cx) * TRAVEL * rest : 0;
        const scale = 1 - ZOOM * rest;
        put(uniforms.uRectB.value[countB], glyph, dx, 0, scale);
        write(2, countB, glyph, scale, rest * SOFTNESS, reach * Math.pow(rest, 0.85), Math.sin(Math.PI * e));
        countB++;
      }
    }
    uniforms.uCountA.value = countA;
    uniforms.uCountB.value = countB;
    glyphTexture.needsUpdate = true;
  };

  const render = (time: number): void => {
    if (lost) return;
    let t = 1;
    if (morphAt >= 0) {
      t = clamp((time - morphAt) / DURATION, 0, 1);
      if (t >= 1) {
        morphAt = -1;
        current = target;
        from = -1;
      }
    }
    const active = morphAt >= 0;
    const a = active && from >= 0 ? wordAt(from) : null;
    const b = started ? wordAt(active ? target : current) : null;
    layout(a, b, active ? t : 1);
    uniforms.uTintAmount.value = a ? TINT : 0;
    uniforms.uAtlasA.value = a?.texture ?? empty;
    uniforms.uAtlasB.value = b?.texture ?? empty;
    uniforms.uGoo.value = GOO * fontPx;
    uniforms.uSwell.value = SWELL * fontPx;
    uniforms.uBand.value = Math.max(0.5, fontPx * 0.05);
    uniforms.uCap.value = cap;
    renderer.render(scene, camera);
  };

  const schedule = (): void => {
    if (destroyed || raf) return;
    raf = view.requestAnimationFrame(frame);
  };

  const begin = (next: number, fromIndex: number): void => {
    if (words.length === 0) return;
    const index = ((next % words.length) + words.length) % words.length;
    report(index);
    if (reduced) {
      current = index;
      target = index;
      from = -1;
      morphAt = -1;
      lastSwitch = now();
      render(now());
      return;
    }
    from = fromIndex;
    target = index;
    morphAt = now();
    lastSwitch = morphAt;
    schedule();
  };

  const advance = (): void => {
    if (words.length < 2) return;
    const base = morphAt >= 0 ? target : current;
    if (morphAt >= 0) current = target;
    begin(base + 1, base);
  };

  function frame(): void {
    raf = 0;
    if (destroyed || lost || hidden || !visible) return;
    const time = now();
    const waiting = started && !reduced && morphAt < 0 && words.length > 1;
    if (waiting && !held && time - lastSwitch >= INTERVAL) advance();
    render(time);
    if (morphAt >= 0) {
      schedule();
      return;
    }
    // a morph may have ended inside render(): re-arm the interval from here
    const idle = started && !reduced && words.length > 1 && !held;
    if (idle) {
      if (timer) view.clearTimeout(timer);
      timer = view.setTimeout(() => {
        timer = 0;
        schedule();
      }, Math.max(16, (INTERVAL - (time - lastSwitch)) * 1000));
    }
  }

  const start = (): void => {
    if (started || destroyed) return;
    started = true;
    if (reduced) {
      current = 0;
      target = 0;
      from = -1;
      morphAt = -1;
      lastSwitch = now();
      report(0);
      render(now());
    } else begin(0, -1);
  };

  const resizer = new ResizeObserver(() => {
    if (destroyed) return;
    build(false);
    render(now());
    if (visible && !hidden) schedule();
  });
  resizer.observe(root);

  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    if (!entry) return;
    visible = entry.isIntersecting;
    if (destroyed || !visible) return;
    if (!started) start();
    schedule();
  });
  observer.observe(root);

  const themes = new MutationObserver(() => {
    colours();
    render(now());
  });
  themes.observe(doc.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });

  const scheme = view.matchMedia("(prefers-color-scheme: dark)");
  const onScheme = (): void => {
    colours();
    render(now());
  };
  scheme.addEventListener("change", onScheme);

  const onVisibility = (): void => {
    if (destroyed) return;
    hidden = doc.hidden;
    if (hidden) {
      if (raf) view.cancelAnimationFrame(raf);
      raf = 0;
      if (timer) view.clearTimeout(timer);
      timer = 0;
      return;
    }
    if (visible) schedule();
  };
  doc.addEventListener("visibilitychange", onVisibility);

  const onLost = (event: Event): void => {
    event.preventDefault();
    lost = true;
  };
  const onRestored = (): void => {
    lost = false;
    build(true);
    colours();
    render(now());
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  colours();
  build(true);
  render(now());
  if (reduced) {
    started = true;
    lastSwitch = now();
    report(0);
    render(now());
  }
  if (doc.fonts?.ready) {
    void doc.fonts.ready.then(() => {
      if (destroyed) return;
      build(true);
      colours();
      render(now());
    });
  }

  const sync = (): void => {
    if (destroyed) return;
    if (wasHeld && !held) lastSwitch = now();
    wasHeld = held;
    colours();
    build(false);
    render(now());
    if (visible && !hidden) schedule();
  };

  const goTo = (index: number): void => {
    if (destroyed || words.length === 0) return;
    const next = clamp(Math.round(index), 0, words.length - 1);
    const base = morphAt >= 0 ? target : current;
    if (next === base) return;
    if (morphAt >= 0) current = target;
    begin(next, base);
  };

  const setHeld = (value: boolean): void => {
    if (destroyed || held === value) return;
    held = value;
    sync();
  };

  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    if (raf) view.cancelAnimationFrame(raf);
    if (timer) view.clearTimeout(timer);
    raf = 0;
    timer = 0;
    resizer.disconnect();
    observer.disconnect();
    themes.disconnect();
    scheme.removeEventListener("change", onScheme);
    doc.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
    for (const word of words) word.texture?.dispose();
    words = [];
    plan = null;
    empty.dispose();
    glyphTexture.dispose();
    material.dispose();
    quad.geometry.dispose();
    renderer.dispose();
    canvas.remove();
    root.classList.remove("is-live");
    root.removeAttribute("data-active");
    if (wasStatic) root.style.position = "";
  };

  return { goTo, setHeld, sync, destroy };
}

/** Mount the morph inside `root`. Returns null when there is no word or no WebGL2. */
export function mountAboutMorph(root: HTMLElement, opts?: AboutMorphOptions): AboutMorphHandle | null {
  if (!root || !root.querySelector("[data-morph-word]")) return null;
  return createMorph(root, opts ?? {});
}

/** The value rail ([data-morph-values]) that belongs to the same block as root. */
function findRail(root: HTMLElement): HTMLElement | null {
  let node: HTMLElement | null = root;
  for (let depth = 0; node && depth < 5; depth++) {
    const list = node.querySelector<HTMLElement>("[data-morph-values]");
    if (list) return list;
    node = node.parentElement;
  }
  return null;
}

/** Mirror the active index onto the page's value rail (items + 3.6 s bars). */
function syncValueRail(root: HTMLElement, list: HTMLElement | null, index: number): void {
  if (!list) return;
  const items = Array.from(list.querySelectorAll<HTMLElement>("[data-morph-item]"));
  items.forEach((item, at) => item.classList.toggle("is-active", at === index));
  for (const item of items) {
    for (const bar of Array.from(item.querySelectorAll<HTMLElement>("[data-morph-bar]"))) {
      bar.style.animation = "none";
      void bar.offsetWidth;
      bar.style.animation = "";
      bar.style.animationDuration = "3.6s";
      bar.style.animationTimingFunction = "linear";
    }
  }
  root.dispatchEvent(new CustomEvent("morphchange", { detail: { index }, bubbles: true }));
}

/** Hover (mouse) / focus / click a rail item to pick a word; leaving resumes the carousel. */
function wireRail(handle: AboutMorphHandle, list: HTMLElement | null): void {
  if (!list) return;
  const items = Array.from(list.querySelectorAll<HTMLElement>("[data-morph-item]"));
  items.forEach((item, index) => {
    const pick = (): void => {
      handle.goTo(index);
      handle.setHeld(true);
    };
    item.addEventListener("pointerenter", (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pick();
    });
    item.addEventListener("focus", pick);
    item.addEventListener("click", pick);
    item.addEventListener("blur", () => handle.setHeld(false));
  });
  list.addEventListener("pointerleave", () => handle.setHeld(false));
}

const boot = typeof document === "undefined" ? null : document.querySelector<HTMLElement>("[data-morph-root]");
if (boot) {
  const rail = findRail(boot);
  const handle = mountAboutMorph(boot, { onIndex: (index) => syncValueRail(boot, rail, index) });
  if (handle) wireRail(handle, rail);
}
