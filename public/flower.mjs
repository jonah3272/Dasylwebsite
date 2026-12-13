// The same five-lobed centreline and pose as the chrome mesh. All extra
// geometry lives in object space. One reusable colour and depth buffer per worker.
const { sin, cos, hypot, min, max, sqrt, abs, PI } = Math,
  tau = 2 * PI;
const cap = (v) => max(0, min(255, v)) | 0;
function rgb(r, g, b) {
  return 0xff000000 | (cap(b) << 16) | (cap(g) << 8) | cap(r);
}
function center(t) {
  const r = 2.04 + 0.82 * cos(5 * t),
    s = sin(5 * t);
  return [
    r * cos(t) + 0.108 * s * sin(t),
    r * sin(t) - 0.108 * s * cos(t),
    0.79 * s,
  ];
}
const norm = ([a, b, c]) => {
  const k = 1 / hypot(a, b, c);
  return [a * k, b * k, c * k];
};
const cross = ([a, b, c], [x, y, z]) => [
  b * z - c * y,
  c * x - a * z,
  a * y - b * x,
];
const plus = ([a, b, c], [x, y, z], k = 1) => [a + k * x, b + k * y, c + k * z];
const rings = 2048;
const frames = Array.from({ length: rings }, (_, i) => {
  const t = (tau * i) / rings,
    p = center(t),
    tangent = norm(plus(center(t + 0.001), center(t - 0.001), -1));
  const u = norm([tangent[1], -tangent[0], 0]),
    v = cross(u, tangent);
  return { p, tangent, u, v };
});
function surface(f, a) {
  return plus(plus([0, 0, 0], f.u, cos(a)), f.v, sin(a));
}
let seed = 521;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const C = new Float64Array(9);
function rotate(x, y, z) {
  const a = cos(x),
    b = sin(x),
    c = cos(y),
    d = sin(y),
    e = cos(z),
    f = sin(z);
  C.set([
    e * c,
    -e * d * b - f * a,
    -e * d * a + f * b,
    -f * c,
    f * d * b - e * a,
    f * d * a + e * b,
    d,
    c * b,
    c * a,
  ]);
}
function X(x, y, z) {
  return C[0] * x + C[1] * y + C[2] * z;
}
function Y(x, y, z) {
  return C[3] * x + C[4] * y + C[5] * z;
}
function Z(x, y, z) {
  return C[6] * x + C[7] * y + C[8] * z;
}
const project = (p) => [mid + scale * X(...p), mid + scale * Y(...p), Z(...p)];
let side = 0,
  scale,
  mid,
  pixels,
  depth;
function disc(x, y, z, r, color) {
  const y0 = (y - r + 0.99) | 0,
    y1 = (y + r) | 0;
  for (let j = y0; j <= y1; j++) {
    const d = sqrt(max(0, r * r - (j - y) * (j - y)));
    const end = min(side - 1, (x + d) | 0),
      begin = max(0, (x - d + 0.99) | 0);
    if (j < 0 || j >= side) continue;
    // The first pass has no foreground geometry to depth-test.
    if (z === -7) {
      pixels.fill(color, j * side + begin, j * side + end + 1);
      continue;
    }
    for (let i = begin, idx = j * side + i; i <= end; i++, idx++) {
      if (z > depth[idx]) {
        pixels[idx] = color;
        depth[idx] = z;
      }
    }
  }
}
// A soft-sided tapered stroke with a subpixel tip for each individual blade.
function blade(x, y, z, dx, dy, dz, r, shade, tip) {
  const span = max(abs(dx), abs(dy)),
    count = (span + 1) | 0,
    step = 1 / count;
  dx *= step;
  dy *= step;
  dz *= step;
  const offset = abs(dx) > abs(dy) ? side : 1;
  for (let i = 0; i <= count; i++, x += dx, y += dy, z += dz) {
    const idx = ((y + 0.5) | 0) * side + ((x + 0.5) | 0);
    const color = i > count * 0.58 ? tip : shade;
    if (z > depth[idx]) {
      depth[idx] = z;
      pixels[idx] = color;
    }
    if (i < r * count) {
      if (z > depth[idx + offset]) {
        depth[idx + offset] = z;
        pixels[idx + offset] = color;
      }
      if (r > 0.72 && z > depth[idx - offset]) {
        depth[idx - offset] = z;
        pixels[idx - offset] = color;
      }
    }
  }
}
const blades = 46000,
  stems = new Float32Array(blades * 11),
  flowers = [];
let grassReady = false;
function plant() {
  seed = 3804;
  for (let i = 0; i < blades; i++) {
    const j = (rand() * rings) | 0,
      f = frames[j],
      a = rand() * tau,
      n = surface(f, a);
    const pos = plus(f.p, n, 0.489 + 0.027 * rand());
    const h = 0.072 + rand() ** 1.5 * 0.125,
      tip = plus(
        plus(plus([0, 0, 0], n, h), f.tangent, rand() * 0.105 - 0.03),
        cross(n, f.tangent),
        0.115 * (rand() - 0.52),
      );
    const hue = 0.5 + 0.5 * sin(a * 2 + j * 0.039 + sin(j * 0.022) * 2);
    const local =
      0.91 + 0.11 * cos(j * 0.039 + a * 3) + 0.12 * cos(j * 0.021 - a * 2);
    const bright = (0.52 + 0.69 * rand()) * local;
    stems.set([...pos, ...tip, n[0], n[1], n[2], hue, bright], 11 * i);
  }
  const hues = [
    [255, 254, 232],
    [255, 255, 255],
    [255, 184, 25],
    [255, 249, 228],
    [255, 95, 117],
    [213, 171, 255],
    [255, 235, 204],
  ];
  for (let i = 0; i < 293; i++) {
    const f = frames[(rand() * rings) | 0],
      n = surface(f, rand() * tau);
    const pos = plus(f.p, n, 0.675 + rand() * 0.066),
      axis = norm(plus(n, f.tangent, (rand() - 0.5) * 0.84)),
      u = norm(cross(axis, f.tangent)),
      v = cross(u, axis);
    const k = (rand() * hues.length) | 0;
    flowers.push({
      pos,
      n: axis,
      u,
      v,
      hue: hues[k],
      r: 0.058 + 0.12 * rand() ** 1.5,
      count: k === 4 || k === 5 ? 6 : 9 + ((rand() * 5) | 0),
      phase: rand() * tau,
    });
  }
  grassReady = true;
}
function meadow(t) {
  if (!grassReady) plant();
  // A solid moss underlayer closes gaps between the fine blade silhouettes.
  for (let i = 0; i < rings; i += 5) {
    const { p } = frames[i],
      r = 0.535 * scale;
    disc(mid + scale * X(...p), mid + scale * Y(...p), -7, r, 0xff123109);
  }
  const wind = sin(t * 1.9) * 0.022,
    r = min(0.91, scale * 0.006);
  for (let i = 0; i < stems.length; i += 11) {
    const x = stems[i],
      y = stems[i + 1],
      z = stems[i + 2],
      a = stems[i + 6],
      b = stems[i + 7],
      c = stems[i + 8],
      nz = Z(a, b, c);
    if (nz < -0.6) continue;
    const nx = X(a, b, c),
      ny = Y(a, b, c),
      q = stems[i + 9];
    const light =
      (0.62 + max(-0.28, 0.54 * nz - 0.61 * ny - 0.39 * nx) * 0.78) *
      stems[i + 10] *
      (1 + 0.099 * Z(x, y, z));
    const l = (51 + q * 69) * light,
      green = (132 + q * 41) * light,
      blue = (17 + 25 * (1 - q)) * light;
    const dx = stems[i + 3] + wind * (0.3 + 0.7 * q),
      dy = stems[i + 4],
      dz = stems[i + 5];
    blade(
      mid + scale * X(x, y, z),
      mid + scale * Y(x, y, z),
      Z(x, y, z),
      scale * X(dx, dy, dz),
      scale * Y(dx, dy, dz),
      Z(dx, dy, dz),
      r,
      rgb(l * 0.49, green * 0.65, blue * 0.64),
      rgb(l, green, blue),
    );
  }
  for (const flower of flowers) {
    const { u, v, n, hue, count, phase } = flower;
    const nz = Z(...n);
    if (nz < -0.4) continue;
    const p = plus(flower.pos, u, 0.029 * sin(t * 1.8 + phase)),
      [x, y, z] = project(p);
    const radius = scale * flower.r,
      lum = 0.87 + 0.13 * nz - 0.15 * Y(...n);
    const wu = X(...u) * radius,
      hu = Y(...u) * radius,
      wv = X(...v) * radius,
      hv = Y(...v) * radius;
    const zu = Z(...u) * flower.r,
      zv = Z(...v) * flower.r;
    for (let i = 0; i < count; i++) {
      const angle = (tau * i) / count + phase;
      const c = cos(angle),
        s = sin(angle),
        dx = c * wu + s * wv,
        dy = c * hu + s * hv,
        dz = c * zu + s * zv;
      const shade = lum * (0.93 - 0.14 * s + 0.075 * c);
      const color = rgb(hue[0] * shade, hue[1] * shade, hue[2] * shade),
        shine = rgb(
          hue[0] * shade + 18,
          hue[1] * shade + 17,
          hue[2] * shade + 18,
        );
      const w = radius * (count > 8 ? 0.155 : 0.29);
      for (let j = 2; j <= 8; j++) {
        const f = j * 0.11;
        disc(
          x + dx * f,
          y + dy * f,
          z + dz * f + 0.012 * f * f,
          w * (0.72 + 0.27 * sin(j * 0.4)),
          j < 6 ? color : shine,
        );
      }
    }
    disc(x, y, z + 0.02, radius * 0.32, rgb(205 * lum, 106 * lum, 7));
    disc(
      x - 0.025 * radius,
      y - 0.06 * radius,
      z + 0.045,
      radius * 0.24,
      rgb(255, 191 * lum, 19),
    );
    disc(
      x - 0.06 * radius,
      y - 0.115 * radius,
      z + 0.06,
      radius * 0.11,
      0xff8deaff,
    );
  }
}

let stars = null;
const spectrum = [
  [18, 7, 74],
  [42, 14, 186],
  [31, 87, 251],
  [84, 183, 255],
  [183, 246, 251],
  [135, 90, 255],
  [129, 21, 222],
  [229, 47, 190],
  [255, 108, 87],
  [255, 203, 100],
  [255, 135, 213],
  [167, 53, 226],
  [105, 33, 216],
  [43, 17, 142],
  [18, 7, 74],
];
function galaxy(t, energy) {
  if (!stars) {
    seed = 275;
    stars = new Float32Array(34000 * 10);
    for (let i = 0; i < stars.length; i += 10) {
      const loose = rand() < 0.115;
      const radius = loose
        ? 0.56 + rand() ** 2 * 0.455
        : 0.605 - rand() ** 2 * 0.41;
      const theta = tau * rand();
      const j = rand() * rings;
      const size = loose
        ? 0.004 + rand() ** 4 * 0.046
        : 0.011 + rand() ** 2 * 0.039;
      const band =
        0.5 +
        0.29 * sin((j * tau * 3) / rings + 0.7 * sin(theta * 2)) +
        0.11 * cos(theta + (j * tau * 13) / rings) +
        0.2 * (rand() - 0.5);
      const col = spectrum[min(14, max(0, Math.round(band * 14)))];
      stars.set(
        [
          j,
          radius,
          theta,
          size,
          ...col,
          0.46 + rand() * 0.78,
          rand() * tau,
          loose ? 1 : 0,
        ],
        i,
      );
    }
  }
  const spin = t * 0.62;
  for (let i = 0; i < stars.length; i += 10) {
    const loose = stars[i + 9];
    const pos = (stars[i] + t * (loose ? 31 : 14)) % rings;
    const j = pos | 0,
      f = frames[j],
      g = frames[(j + 1) % rings],
      frac = pos - j;
    const phase = stars[i + 8],
      wave = sin(phase + spin * 2);
    const a = stars[i + 2] + spin + wave * 0.17;
    const r = stars[i + 1] * (1 + loose * (wave * 0.13 + energy * 0.52));
    const c = r * cos(a),
      s = r * sin(a);
    const x = f.p[0] + frac * (g.p[0] - f.p[0]) + f.u[0] * c + f.v[0] * s;
    const y = f.p[1] + frac * (g.p[1] - f.p[1]) + f.u[1] * c + f.v[1] * s;
    const z = f.p[2] + frac * (g.p[2] - f.p[2]) + f.u[2] * c + f.v[2] * s;
    const px = mid + scale * X(x, y, z),
      py = mid + scale * Y(x, y, z),
      pz = Z(x, y, z);
    const localZ = Z(
      c * f.u[0] + s * f.v[0],
      c * f.u[1] + s * f.v[1],
      c * f.u[2] + s * f.v[2],
    );
    const gain = (0.58 + 0.14 * pz + 0.55 * localZ) * stars[i + 7];
    const size = max(0.7, stars[i + 3] * scale * (0.88 + pz * 0.08));
    const flare = max(0, wave * 0.91 + stars[i + 7] - 0.96);
    const q = flare * flare * flare * 128;
    const red = gain * stars[i + 4] + q,
      green = gain * stars[i + 5] + q,
      blue = gain * stars[i + 6] + q;
    disc(px, py, pz, size, rgb(red, green, blue));
    if (size > 1.5)
      disc(
        px - 0.23 * size,
        py - 0.25 * size,
        pz + 0.003,
        size * 0.45,
        rgb(red + 47, green + 40, blue + 65),
      );
    if (q > 151 && size > scale * 0.022 && pz > 0.24 && i % 50 === 0) {
      for (let k = 0; k < 5; k++) {
        const radius = (5 - k) * 0.144 * size;
        disc(px + k * size * 0.61, py, pz + 0.006, radius, -1);
        disc(px - k * size * 0.61, py, pz + 0.006, radius, -1);
        disc(px, py + k * size * 0.83, pz + 0.006, radius, -1);
        disc(px, py - k * size * 0.83, pz + 0.006, radius, -1);
      }
    }
  }
}

const density = 288,
  cols = 54,
  stride = 5;
let liquid = null,
  pool = null,
  drops = [];
const N = 640;
function waterColor(x, y) {
  const z = sqrt(max(0, 1 - x * x - y * y));
  const grazing = 1 - z;
  const u = x * 2 * z,
    v = y * 2 * z;
  const ripple =
    sin(9 * u + 3 * v) +
    0.37 * sin(18 * v - 4 * u) +
    0.22 * cos(25 * u + 11 * v);
  const sky = -v + 0.082 * ripple + 0.052 * sin(9 * v + 6 * u);
  const crest =
    Math.exp(-(((sky - 0.52) * 7) ** 2)) +
    0.8 * Math.exp(-(((sky + 0.69) * 7) ** 2));
  const caustic =
    sin(14 * u + 2.5 * ripple - 5 * v) +
    0.74 * sin(21 * v + 3 * u + 2 * ripple);
  const thread = Math.exp(-90 * caustic * caustic);
  const lobe =
    Math.exp(-46 * ((u + 0.44) ** 2 + (v + 0.75) ** 2)) +
    0.7 * Math.exp(-55 * ((u - 0.53) ** 2 + (v - 0.53) ** 2));
  const shine = 215 * crest ** 4 + 185 * lobe + 49 * thread;
  const body =
    0.49 +
    0.41 * cos(6 * sky + 1.65 * u + ripple * 0.43) +
    0.19 * sin(11 * u - 8 * v + 2 * ripple);
  const ice = max(0, body - 0.59) * 240;
  const rim = 1 - 0.92 * grazing ** 5;
  return rgb(
    (8 + ice + shine + 48 * body) * rim,
    (69 + 179 * body + shine) * rim,
    (142 + 112 * body + shine) * rim,
  );
}
function fillTriangle(i, j, k) {
  const m = liquid;
  let a = i,
    b = j,
    c = k;
  if (m[a + 1] > m[b + 1]) {
    a = j;
    b = i;
  }
  if (m[b + 1] > m[c + 1]) {
    const v = b;
    b = c;
    c = v;
  }
  if (m[a + 1] > m[b + 1]) {
    const v = a;
    a = b;
    b = v;
  }
  const y = m[a + 1],
    x = m[a],
    l = m[b + 1] - y,
    h = m[c + 1] - y;
  const d = m[b] - x,
    w = m[c] - x;
  const area = d * h - w * l;
  if (abs(area) < 0.00001) return;
  const end = Math.ceil(y + h),
    dz = m[c + 2] - m[a + 2],
    du = m[c + 3] - m[a + 3],
    dv = m[c + 4] - m[a + 4];
  const sz = ((m[b + 2] - m[a + 2]) * h - dz * l) / area,
    su = ((m[b + 3] - m[a + 3]) * h - du * l) / area,
    sv = ((m[b + 4] - m[a + 4]) * h - dv * l) / area;
  for (let row = Math.ceil(y); row < end; row++) {
    const dy = row - y,
      ratio = dy / h;
    const x0 = x + ratio * w,
      x1 = dy < l ? x + (d * dy) / l : x + d + ((w - d) * (dy - l)) / (h - l);
    const start = Math.ceil(min(x0, x1)),
      stop = Math.ceil(max(x0, x1)),
      off = start - x0;
    let z = m[a + 2] + dz * ratio + off * sz,
      u = m[a + 3] + du * ratio + off * su,
      v = m[a + 4] + dv * ratio + off * sv;
    for (
      let q = start, idx = row * side + start;
      q < stop;
      q++, idx++, z += sz, u += su, v += sv
    ) {
      if (z < depth[idx]) continue;
      depth[idx] = z;
      pixels[idx] = pool[(v | 0) * N + (u | 0)];
    }
  }
}
function water(t, energy) {
  if (!liquid) {
    seed = 312;
    liquid = new Float32Array(density * cols * stride);
    pool = new Int32Array(N * N);
    for (let i = 0; i < N * N; i++)
      pool[i] = waterColor(
        (((i % N) + 0.5) * 2) / N - 1,
        ((((i / N) | 0) + 0.5) * 2) / N - 1,
      );
    for (let i = 0; i < 132; i++) {
      const a = rand() * tau,
        f = frames[(rand() * rings) | 0];
      drops.push({
        f,
        n: surface(f, a),
        radius: 0.009 + rand() ** 4 * 0.084,
        offset: 0.585 + rand() ** 2 * 0.63,
        phase: rand() * tau,
      });
    }
  }
  const m = liquid;
  for (let i = 0; i < density; i++) {
    const f = frames[Math.round((i * rings) / density)],
      b = (tau * i) / density;
    const flow = t * 1.56 - 10 * b,
      eddy = sin(b * 9 + 0.89 * t);
    for (let j = 0; j < cols; j++) {
      const a = (tau * j) / cols,
        c = cos(a),
        s = sin(a),
        p = (i * cols + j) * stride;
      const q = flow + 3 * a + 1.4 * eddy + sin(4 * a + t);
      const w = 2 * flow - 5 * a + 2 * sin(b * 5 - t) + cos(a * 3 - t);
      const ripple = 0.8 * sin(q) + 0.42 * cos(w);
      const radius =
        0.596 +
        (0.032 + 0.014 * energy) * ripple +
        0.017 * sin(4 * b + 2 * a - t);
      const tangent =
        0.064 * cos(q) - 0.059 * sin(w) + 0.018 * cos(5 * flow + 7 * a);
      const crosswave =
        -0.085 * cos(q) - 0.055 * sin(w) + 0.022 * sin(3 * w + 0.4);
      const u = c - crosswave * s,
        v = s + crosswave * c;
      let x = f.p[0] + radius * (f.u[0] * c + f.v[0] * s);
      let y = f.p[1] + radius * (f.u[1] * c + f.v[1] * s);
      let z = f.p[2] + radius * (f.u[2] * c + f.v[2] * s);
      m[p] = mid + scale * X(x, y, z);
      m[p + 1] = mid + scale * Y(x, y, z);
      m[p + 2] = Z(x, y, z);
      x = tangent * f.tangent[0] + f.u[0] * u + f.v[0] * v;
      y = tangent * f.tangent[1] + f.u[1] * u + f.v[1] * v;
      z = tangent * f.tangent[2] + f.u[2] * u + f.v[2] * v;
      const inv =
        (N * 0.5 - 1) / sqrt(1 + crosswave * crosswave + tangent * tangent);
      m[p + 3] = N * 0.5 + inv * X(x, y, z);
      m[p + 4] = N * 0.5 + inv * Y(x, y, z);
    }
  }
  for (let i = 0; i < density; i++)
    for (let j = 0; j < cols; j++) {
      const a = (i * cols + j) * stride,
        b = (((i + 1) % density) * cols + j) * stride,
        k = j === cols - 1 ? (1 - cols) * stride : stride;
      fillTriangle(a, b, a + k);
      fillTriangle(b, b + k, a + k);
    }
  for (const { f, n, radius, offset, phase } of drops) {
    const r = radius * scale;
    const [x, y, z] = project(
      plus(
        f.p,
        n,
        min(1.28, offset + 0.067 * sin(t * 1.6 + phase) + energy * 0.21),
      ),
    );
    for (let j = Math.ceil(y - r); j <= y + r; j++)
      for (let i = Math.ceil(x - r); i <= x + r; i++) {
        const u = (i - x) / r,
          v = (j - y) / r,
          d = u * u + v * v;
        if (d >= 1) continue;
        const idx = j * side + i;
        if (z < depth[idx]) continue;
        depth[idx] = z;
        const light = 1 - 0.86 * d ** 6;
        const spot = max(0, 1 - 7 * ((u + 0.42) ** 2 + (v + 0.46) ** 2));
        const glint =
          spot * 222 +
          128 * max(0, 1 - 15 * ((u - 0.25) ** 2 + (v - 0.68) ** 2));
        pixels[idx] = rgb(
          (105 + v * 84 + glint) * light,
          (200 + v * 56 + glint) * light,
          (238 + v * 22 + glint) * light,
        );
      }
  }
}
export function render({ width, x, y, z, time, id, energy = 0, buffer }) {
  if (side !== width) {
    side = width;
    scale = side / 8.04;
    mid = side * 0.5;
    depth = new Float32Array(side * side);
  }
  depth.fill(-8);
  pixels =
    buffer?.byteLength === side * side * 4
      ? new Uint32Array(buffer)
      : new Uint32Array(side * side);
  pixels.fill(0);
  rotate(x, y, z);
  if (id === 1) meadow(time);
  else if (id === 2) water(time, energy);
  else galaxy(time, energy);
  return pixels.buffer;
}
if (typeof self !== "undefined" && typeof document === "undefined") {
  self.onmessage = ({ data }) => {
    const buffer = render(data);
    self.postMessage({ width: data.width, id: data.id, buffer }, [buffer]);
  };
}
