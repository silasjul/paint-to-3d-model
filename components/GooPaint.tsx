import { useFrame } from '@react-three/fiber';
import {
  BackSide,
  Color,
  DataTexture,
  FloatType,
  NearestFilter,
  PerspectiveCamera,
  RGBAFormat,
  ShaderMaterial,
  Vector3,
  Vector4,
} from 'three';
import { useLevaStore } from '@/stores/levaStore';
import {
  MAX_PAINT_POINTS,
  MAX_PAINT_STROKES,
  PAINT_CANVAS_HEIGHT,
  PAINT_CANVAS_POSITION,
  PAINT_CANVAS_WIDTH,
} from '@/configs/paintConfig';
import { usePaintStore, type Stroke } from '@/stores/paintStore';

const CHUNK = 16;
const MAX_CHUNKS = MAX_PAINT_POINTS / CHUNK;

// Data texture layout (width MAX_PAINT_POINTS, height 4). All stroke and
// culling data lives in the texture so nothing hits GPU uniform limits:
// row 0: point xyz + radius; the radius sign is the connect flag
//        (positive = a paint segment runs from this point to the next texel)
// row 1: point rgb color
// row 2: chunk bounding spheres (xyz + radius), one per CHUNK points
// row 3: per stroke, two texels: bounding sphere, then (start, count, 0, 0)
const ROW_POS = 0;
const ROW_META = 1;
const ROW_CHUNK = 2;
const ROW_STROKE = 3;

const BOX_MIN = new Vector3(
  -PAINT_CANVAS_WIDTH / 2 - 0.25,
  PAINT_CANVAS_POSITION[1] - PAINT_CANVAS_HEIGHT / 2 - 0.3,
  -0.35
);
const BOX_MAX = new Vector3(
  PAINT_CANVAS_WIDTH / 2 + 0.25,
  PAINT_CANVAS_POSITION[1] + PAINT_CANVAS_HEIGHT / 2 + 0.25,
  0.35
);

function fillPaintData(all: Stroke[], data: Float32Array, global: Vector4): number {
  let ptr = 0;
  let strokeIdx = 0;
  const color = new Color();

  for (const stroke of all) {
    if (strokeIdx >= MAX_PAINT_STROKES || ptr + 2 > MAX_PAINT_POINTS) break;
    const start = ptr;
    const seed = stroke.id * 3.7;
    const pts = stroke.points;
    color.set(stroke.color);

    let maxR = 0;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    const write = (x: number, y: number, z: number, r: number, connect: number) => {
      const o = (ROW_POS * MAX_PAINT_POINTS + ptr) * 4;
      data[o] = x;
      data[o + 1] = y;
      data[o + 2] = z;
      data[o + 3] = connect > 0 ? r : -r;
      const m = (ROW_META * MAX_PAINT_POINTS + ptr) * 4;
      data[m] = color.r;
      data[m + 1] = color.g;
      data[m + 2] = color.b;
      maxR = Math.max(maxR, r);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
      ptr++;
    };

    if (pts.length === 1) {
      const [x, y, z] = pts[0].position;
      write(x, y + 0.01, z, stroke.size * 1.3, 1);
      write(x, y - 0.015, z, stroke.size * 1.15, 0);
    } else {
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        const [x, y, z] = pts[i].position;
        const [px, py, pz] = pts[i - 1].position;
        cum.push(cum[i - 1] + Math.hypot(x - px, y - py, z - pz));
      }

      for (let i = 0; i < pts.length && ptr < MAX_PAINT_POINTS; i++) {
        const [x, y, z] = pts[i].position;
        const arc = cum[i];
        let r =
          stroke.size *
          (1 + 0.22 * Math.sin(arc * 6.1 + seed) + 0.12 * Math.sin(arc * 14.3 + seed * 2.1));
        if (i === 0) r *= 1.25;
        write(x, y, z, r, i < pts.length - 1 ? 1 : 0);
      }
    }

    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const cz = (minZ + maxZ) / 2;
    const radius = Math.hypot(maxX - cx, maxY - cy, maxZ - cz) + maxR + 0.08;
    const sb = (ROW_STROKE * MAX_PAINT_POINTS + strokeIdx * 2) * 4;
    data[sb] = cx;
    data[sb + 1] = cy;
    data[sb + 2] = cz;
    data[sb + 3] = radius;
    data[sb + 4] = start;
    data[sb + 5] = ptr - start;
    strokeIdx++;
  }

  // Per-chunk and global bounding spheres over the written points. A chunk
  // includes one extra point so segments crossing its boundary stay covered.
  let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity, gMaxR = 0;
  let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;
  for (let c = 0; c * CHUNK < ptr; c++) {
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxR = 0;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    const end = Math.min(c * CHUNK + CHUNK, ptr - 1);
    for (let idx = c * CHUNK; idx <= end; idx++) {
      const o = idx * 4;
      const x = data[o], y = data[o + 1], z = data[o + 2];
      const r = Math.abs(data[o + 3]);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
      maxR = Math.max(maxR, r);
    }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const cz = (minZ + maxZ) / 2;
    const cb = (ROW_CHUNK * MAX_PAINT_POINTS + c) * 4;
    data[cb] = cx;
    data[cb + 1] = cy;
    data[cb + 2] = cz;
    data[cb + 3] = Math.hypot(maxX - cx, maxY - cy, maxZ - cz) + maxR + 0.02;
    gMinX = Math.min(gMinX, minX); gMaxX = Math.max(gMaxX, maxX);
    gMinY = Math.min(gMinY, minY); gMaxY = Math.max(gMaxY, maxY);
    gMinZ = Math.min(gMinZ, minZ); gMaxZ = Math.max(gMaxZ, maxZ);
    gMaxR = Math.max(gMaxR, maxR);
  }
  if (ptr === 0) {
    global.set(0, 0, 0, 0);
  } else {
    const cx = (gMinX + gMaxX) / 2;
    const cy = (gMinY + gMaxY) / 2;
    const cz = (gMinZ + gMaxZ) / 2;
    global.set(
      cx,
      cy,
      cz,
      Math.hypot(gMaxX - cx, gMaxY - cy, gMaxZ - cz) + gMaxR + 0.06
    );
  }

  return strokeIdx;
}

const pointData = new Float32Array(MAX_PAINT_POINTS * 4 * 4);
const pointTexture = new DataTexture(pointData, MAX_PAINT_POINTS, 4, RGBAFormat, FloatType);
pointTexture.minFilter = NearestFilter;
pointTexture.magFilter = NearestFilter;

const uniforms = {
  uPoints: { value: pointTexture },
  uStrokeCount: { value: 0 },
  uGlobal: { value: new Vector4() },
  uPixelScale: { value: 0.001 },
  uWet: { value: 0.7 },
  uDebug: { value: 0 },
  uErode: { value: 0 },
};

export function setGooErode(v: number) {
  uniforms.uErode.value = v;
}

export function getGooErode() {
  return uniforms.uErode;
}

const vertexShader = /* glsl */ `
varying vec3 vWorldPos;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const fragmentShader = /* glsl */ `
#define MAX_STROKES ${MAX_PAINT_STROKES}
#define MAX_POINTS ${MAX_PAINT_POINTS}
#define MAX_CHUNKS ${MAX_CHUNKS}
#define CHUNK ${CHUNK}
#define MAX_STEPS 72
#define HIT_EPS 0.002
#define SMIN_K 0.09

#define ROW_POS 0.125
#define ROW_META 0.375
#define ROW_CHUNK 0.625
#define ROW_STROKE 0.875

varying vec3 vWorldPos;

uniform highp sampler2D uPoints;
uniform int uStrokeCount;
uniform vec4 uGlobal;
uniform float uPixelScale;
uniform float uWet;
uniform float uDebug;
uniform float uErode;

vec4 fetchData(int idx, float row) {
  return texture2D(uPoints, vec2((float(idx) + 0.5) / float(MAX_POINTS), row));
}

float dot2(vec3 v) {
  return dot(v, v);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// iq's round cone: capsule with different radii at each end.
float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 ba = b - a;
  float l2 = max(dot(ba, ba), 1e-8);
  float rr = r1 - r2;
  float a2 = max(l2 - rr * rr, 1e-8);
  float il2 = 1.0 / l2;
  vec3 pa = p - a;
  float y = dot(pa, ba);
  float z = y - l2;
  float x2 = dot2(pa * l2 - ba * y);
  float y2 = y * y * l2;
  float z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

float strokeDist(vec3 p, int s) {
  vec4 range = fetchData(s * 2 + 1, ROW_STROKE);
  int start = int(range.x + 0.5);
  int lastSeg = start + int(range.y + 0.5) - 2;
  int firstChunk = start / CHUNK;
  float d = 1e5;
  for (int c = 0; c < MAX_CHUNKS; c++) {
    int chunk = firstChunk + c;
    int i0 = max(chunk * CHUNK, start);
    if (i0 > lastSeg) break;
    vec4 cb = fetchData(chunk, ROW_CHUNK);
    float cd = length(p - cb.xyz) - cb.w;
    // Culled chunks still contribute their bounding-sphere distance as a
    // conservative lower bound so the march never overshoots them.
    if (cd > 0.16) {
      d = min(d, cd);
      continue;
    }
    int i1 = min(chunk * CHUNK + CHUNK - 1, lastSeg);
    // Leapfrog fetches: each segment reuses the previous end point, and the
    // connect flag rides in the radius sign, so it's one fetch per segment.
    vec4 A = fetchData(i0, ROW_POS);
    for (int i = 0; i < CHUNK; i++) {
      int idx = i0 + i;
      if (idx > i1) break;
      vec4 B = fetchData(idx + 1, ROW_POS);
      if (A.w > 0.0) d = smin(d, sdRoundCone(p, A.xyz, B.xyz, A.w, abs(B.w)), SMIN_K);
      A = B;
    }
  }
  return d;
}

float map(vec3 p) {
  float d = 1e5;
  for (int s = 0; s < MAX_STROKES; s++) {
    if (s >= uStrokeCount) break;
    vec4 sb = fetchData(s * 2, ROW_STROKE);
    float bd = length(p - sb.xyz) - sb.w;
    // Bounding-sphere distance is a valid conservative lower bound, so
    // culled strokes still keep the march from overshooting them.
    if (bd > 0.3) {
      d = min(d, bd);
      continue;
    }
    d = smin(d, strokeDist(p, s), SMIN_K);
  }
  return d + uErode;
}

vec3 colorAt(vec3 p) {
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  for (int s = 0; s < MAX_STROKES; s++) {
    if (s >= uStrokeCount) break;
    vec4 sb = fetchData(s * 2, ROW_STROKE);
    float bd = length(p - sb.xyz) - sb.w;
    if (bd > 0.2) continue;
    float d = strokeDist(p, s);
    float w = exp(-45.0 * max(d + 0.02, 0.0));
    int start = int(fetchData(s * 2 + 1, ROW_STROKE).x + 0.5);
    acc += fetchData(start, ROW_META).rgb * w;
    wsum += w;
  }
  return wsum > 1e-7 ? acc / wsum : vec3(1.0);
}

vec3 calcNormal(vec3 p) {
  const float h = 0.0015;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * map(p + k.xyy * h) +
    k.yyx * map(p + k.yyx * h) +
    k.yxy * map(p + k.yxy * h) +
    k.xxx * map(p + k.xxx * h)
  );
}

void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorldPos - cameraPosition);

  // March only inside the bounding sphere of everything painted.
  vec3 oc = ro - uGlobal.xyz;
  float bq = dot(oc, rd);
  float h2 = bq * bq - (dot(oc, oc) - uGlobal.w * uGlobal.w);

  bool hit = false;
  float minD = 1e5;
  float tAtMin = 1.0;
  float t = 0.0;
  float stepLen = 0.0;
  float eps = HIT_EPS;
  vec3 p = ro;

  bool exited = false;
  if (h2 > 0.0) {
    float sh = sqrt(h2);
    t = max(-bq - sh, 0.0);
    float tEnd = -bq + sh;
    for (int i = 0; i < MAX_STEPS; i++) {
      p = ro + rd * t;
      float d = map(p);
      if (d < minD) {
        minD = d;
        tAtMin = t;
      }
      // Stop once within a pixel's footprint of the surface: distant and
      // oblique rays converge in far fewer steps at no visible cost.
      eps = max(HIT_EPS, t * uPixelScale * 0.6);
      if (d < eps) {
        hit = true;
        break;
      }
      stepLen = max(d * 0.95, 0.006);
      t += stepLen;
      if (t > tEnd) {
        exited = true;
        break;
      }
    }
    // Ran out of steps while still inside the volume and close to a
    // surface: shade the closest approach instead of punching a hole.
    if (!hit && !exited && minD < 0.05) {
      hit = true;
      t = tAtMin;
      stepLen = 0.0;
      p = ro + rd * t;
    }
  }

  float alpha = 1.0;
  bool shade = hit;
  if (hit) {
    // Bisect the last step so the surface position is exact; kills the
    // stair-stepping that raw march positions produce in the shading.
    float t0 = max(t - stepLen, 0.0);
    float t1 = t;
    for (int i = 0; i < 3; i++) {
      float tm = 0.5 * (t0 + t1);
      if (map(ro + rd * tm) < eps) t1 = tm; else t0 = tm;
    }
    t = t1;
    p = ro + rd * t;
  } else {
    // Near-miss fragments become fractional-alpha edge pixels; with
    // alphaToCoverage the MSAA hardware turns that into smooth silhouettes.
    float aaW = tAtMin * uPixelScale * 1.5;
    if (minD < aaW) {
      shade = true;
      alpha = clamp(1.0 - minD / aaW, 0.0, 1.0);
      p = ro + rd * tAtMin;
    }
  }

  if (!shade && uDebug < 0.5) discard;

  vec3 col = vec3(0.35, 0.0, 0.1);
  if (shade) {
    vec3 n = calcNormal(p);
    vec3 V = -rd;
    // Wet pigment absorbs more light: richer, slightly darker base.
    vec3 base = pow(colorAt(p), vec3(1.3)) * mix(1.0, 0.85, uWet);

    vec3 L1 = normalize(vec3(-2.0, 5.0, -4.0));
    vec3 L2 = normalize(vec3(5.0, 8.0, 5.0));
    vec3 amb = mix(vec3(0.20, 0.24, 0.14), vec3(0.55, 0.62, 0.72), n.y * 0.5 + 0.5);
    float dif1 = clamp(dot(n, L1), 0.0, 1.0);
    float dif2 = clamp(dot(n, L2), 0.0, 1.0);
    col = base * (amb + dif1 * vec3(1.05, 1.0, 0.92) * 0.95 + dif2 * vec3(1.0, 0.95, 0.82) * 0.45);

    // Dual-lobe speculars: a broad gloss sheen under a tight liquid-film
    // highlight is the strongest wetness cue.
    float ndh1 = clamp(dot(n, normalize(L1 + V)), 0.0, 1.0);
    float ndh2 = clamp(dot(n, normalize(L2 + V)), 0.0, 1.0);
    float specBroad = pow(ndh1, 60.0) * 0.4 + pow(ndh2, 60.0) * 0.25;
    float specFilm = pow(ndh1, 600.0) * 2.2 + pow(ndh2, 400.0) * 1.4;
    float fresnel = 0.05 + 0.95 * pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 5.0);

    vec3 R = reflect(rd, n);
    vec3 env = mix(vec3(0.22, 0.28, 0.15), vec3(0.7, 0.8, 0.95), smoothstep(-0.2, 0.6, R.y));
    env += vec3(1.0, 0.95, 0.8) * pow(clamp(dot(R, L2), 0.0, 1.0), 600.0) * 8.0;

    col += (specBroad + specFilm) * (0.2 + 0.8 * fresnel) * mix(0.6, 2.4, uWet);
    col += env * fresnel * mix(0.5, 1.8, uWet);

    float ao = clamp(map(p + n * 0.06) / 0.06, 0.0, 1.0);
    col *= mix(mix(0.6, 0.45, uWet), 1.0, ao);
  }

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const gooMaterial = new ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms,
  side: BackSide,
  alphaToCoverage: true,
});

const BOX_CENTER: [number, number, number] = [0, (BOX_MIN.y + BOX_MAX.y) / 2, 0];
const BOX_SIZE: [number, number, number] = [
  BOX_MAX.x - BOX_MIN.x,
  BOX_MAX.y - BOX_MIN.y,
  BOX_MAX.z - BOX_MIN.z,
];

// Rebuild the data texture only when the stroke data actually changed.
let lastStrokes: Stroke[] | null = null;
let lastCurrent: Stroke | null = null;

export default function GooPaint() {
  const debug = useLevaStore((s) => s.paint.debug);

  useFrame(({ camera, size, viewport }) => {
    const { strokes, currentStroke } = usePaintStore.getState();
    if (strokes !== lastStrokes || currentStroke !== lastCurrent) {
      lastStrokes = strokes;
      lastCurrent = currentStroke;
      const all = currentStroke ? [...strokes, currentStroke] : strokes;
      pointData.fill(0);
      uniforms.uStrokeCount.value = fillPaintData(all, pointData, uniforms.uGlobal.value);
      pointTexture.needsUpdate = true;
    }
    const fov = (camera as PerspectiveCamera).fov ?? 50;
    uniforms.uPixelScale.value =
      (2 * Math.tan((fov * Math.PI) / 360)) / (size.height * viewport.dpr);
    uniforms.uDebug.value = debug ? 1 : 0;
  });

  return (
    <group>
      <mesh position={BOX_CENTER}>
        <boxGeometry args={BOX_SIZE} />
        <primitive object={gooMaterial} attach="material" />
      </mesh>
      {debug && (
        <mesh position={BOX_CENTER}>
          <boxGeometry args={BOX_SIZE} />
          <meshBasicMaterial color="red" wireframe />
        </mesh>
      )}
    </group>
  );
}
