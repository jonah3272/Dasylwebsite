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
function meadow(t, bloom, pulse) {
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
    // Open each daisy around its own stem in 3D, keeping the center attached.
    const extent = flower.r * (bloom + 0.24 * pulse * (1 + sin(phase + t * 6)));
    const radius = scale * extent,
      lum = 0.87 + 0.13 * nz - 0.15 * Y(...n);
    const wu = X(...u) * radius,
      hu = Y(...u) * radius,
      wv = X(...v) * radius,
      hv = Y(...v) * radius;
    const zu = Z(...u) * extent,
      zv = Z(...v) * extent;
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

// Fine constellations orbit the same centreline in braided streams.
// Positions and colour travel together rather than sparkling randomly each frame.
let stars;
const spectrum = [
  [36, 10, 108],
  [40, 68, 246],
  [24, 195, 255],
  [132, 250, 251],
  [92, 117, 250],
  [75, 15, 183],
  [163, 38, 237],
  [255, 54, 163],
  [255, 110, 110],
  [255, 193, 100],
  [255, 115, 185],
  [188, 74, 250],
  [73, 24, 225],
  [57, 43, 202],
  [36, 10, 108],
];
function galaxy(t, energy, mx, my, proximity, pulse) {
  if (!stars) {
    seed = 275;
    stars = new Float32Array(36750 * 10);
    for (let i = 0; i < stars.length; i += 10) {
      const flick = rand(),
        loose = flick < 0.083,
        stream = flick > 0.64,
        lane = (rand() * 9) | 0;
      const radius = loose
        ? 0.565 + rand() ** 2 * 0.458
        : stream
          ? 0.615 + 0.033 * rand()
          : 0.536 - rand() ** 2 * 0.26;
      const j = rand() * rings;
      const u = (j * tau) / rings;
      const theta = stream
        ? (lane * tau) / 9 + 0.074 * rand() + sin(u * 4 + lane * 0.28) * 0.36
        : rand() * tau;
      const size = loose
        ? 0.006 + rand() ** 5 * 0.028
        : stream
          ? 0.008 + rand() ** 2 * 0.017
          : 0.021 + rand() ** 2 * 0.024;
      const band =
        0.5 +
        0.34 * sin(u * 2 + 0.6 * sin(5 * u) + 0.14 * cos(theta)) +
        0.052 * cos(theta * 2 + u * 6);
      const col = spectrum[Math.round(band * 14)];
      stars.set(
        [
          j,
          radius,
          theta,
          size,
          ...col,
          0.68 + rand() * 0.48,
          rand() * tau,
          loose ? 2 : stream ? 1 : 0,
        ],
        i,
      );
    }
  }
  const spin = t * 0.53,
    force = 0.77 * proximity + 1.5 * energy + 1.8 * pulse;
  for (let i = 0; i < stars.length; i += 10) {
    const kind = stars[i + 9],
      loose = kind === 2;
    const pos = (stars[i] + t * (loose ? 46 : kind ? 35 : 28)) % rings;
    const j = pos | 0,
      f = frames[j],
      g = frames[(j + 1) % rings],
      frac = pos - j;
    const phase = stars[i + 8],
      wave = sin(phase + spin * 2.7);
    const a =
      stars[i + 2] +
      spin +
      (kind ? 0.032 : 0.11) * wave +
      pos * ((tau * 4) / rings);
    const arc = kind === 1 && i % 30 === 0;
    const r = arc
      ? 0.74 + 0.056 * sin(a * 2 + (pos * tau * 5) / rings + t * 0.6)
      : stars[i + 1] *
        (loose
          ? 1 + wave * 0.106 + energy * 0.12
          : 1 + wave * 0.034 + energy * 0.08);
    const c = r * cos(a),
      s = r * sin(a);
    const vx = f.u[0] * c + f.v[0] * s,
      vy = f.u[1] * c + f.v[1] * s,
      vz = f.u[2] * c + f.v[2] * s;
    const x = f.p[0] + frac * (g.p[0] - f.p[0]) + vx;
    const y = f.p[1] + frac * (g.p[1] - f.p[1]) + vy;
    const z = f.p[2] + frac * (g.p[2] - f.p[2]) + vz;
    let px = X(x, y, z),
      py = Y(x, y, z),
      pz = Z(x, y, z);
    const localZ = Z(vx, vy, vz);
    let halo = 0;
    if (force > 0.005) {
      const dx = px - mx,
        dy = py - my,
        dist = dx * dx + dy * dy;
      if (dist < 5) {
        halo = (force * (1 - dist * 0.2) ** 2) / (0.24 + dist);
        const strength = halo * (0.32 + 0.11 * wave);
        px += strength * (dx * 0.86 - dy * 0.67);
        py += strength * (dy * 0.86 + dx * 0.67);
        pz += strength * 0.18;
      }
    }
    if (abs(px) > 3.95 || abs(py) > 3.95) continue;
    px = mid + scale * px;
    py = mid + scale * py;
    const twinkle = max(0, wave * 1.45 - 0.5);
    const glint = twinkle * twinkle * twinkle;
    const gain =
      max(0.14, (0.76 + 0.144 * pz + 0.6 * localZ) * (kind ? 1.15 : 0.73)) *
      stars[i + 7];
    const size = max(
      0.62,
      (arc ? 0.76 : 1) *
        stars[i + 3] *
        scale *
        (0.98 + 0.11 * pz + 0.06 * halo),
    );
    const shine = arc
      ? 18 + 72 * glint
      : kind
        ? max(0, localZ + 0.28) * (0.42 + glint * 0.59) * 154
        : 0;
    const q = shine + min(halo * 12, 75) + glint * (loose ? 126 : 37);
    const red = gain * stars[i + 4] + q,
      green = gain * stars[i + 5] + q,
      blue = gain * stars[i + 6] + q;
    disc(px, py, pz, size, rgb(red, green, blue));
    if (kind && q > 60 && size > 1.3)
      disc(
        px,
        py,
        pz + 0.008,
        size * 0.5,
        rgb(red + 90, green + 80, blue + 78),
      );
    if (q > 120 && size > 1.55 && pz > -0.28 && i % 310 === 0) {
      const reach = (0.25 + glint * 0.9) * size;
      for (let k = 0; k <= 10; k++) {
        const radius = 0.48 + (10 - k) ** 2 * reach * 0.007;
        disc(px + k * reach * 0.4, py, pz + 0.01, radius, -1);
        disc(px - k * reach * 0.4, py, pz + 0.01, radius, -1);
        disc(px, py + k * reach * 0.63, pz + 0.01, radius, -1);
        disc(px, py - k * reach * 0.63, pz + 0.01, radius, -1);
      }
    }
  }
}

// A shallow refractive body with a moving caustic pattern. This lookup is
// indexed by the projected surface normal. It contains no chrome environment.
const density = 248,
  cols = 48,
  stride = 5;
let liquid = null,
  pool = null,
  drops = [];
const N = 512,
  cells = new Uint8Array(256 * 256);
let shiftX = 0,
  shiftY = 0,
  frequency = 1;
function sunlight() {
  // A periodic, distorted light net, compressed where the surface turns.
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++) {
      const x = (tau * i) / 256,
        y = (tau * j) / 256;
      let u =
        x +
        0.21 * sin(2 * y + x) +
        0.105 * sin(4 * x - y) +
        0.046 * sin(6 * y + 4 * x);
      let v =
        y +
        0.22 * cos(2 * x - y) +
        0.143 * sin(3 * y + 2 * x) +
        0.034 * cos(7 * x - 4 * y);
      const a =
        sin(3 * u + v) + 0.96 * sin(3 * v - u) + 0.41 * cos(4 * u - 3 * v);
      const b = sin(5 * u - v) + sin(4 * v + u) + 0.27 * sin(3 * u + 6 * v);
      cells[i + j * 256] = min(
        225,
        154 / (1 + 92 * a * a) + 58 / (1 + 150 * b * b) + 19 / (1 + 3 * a * a),
      );
    }
}
function waterColor(x, y) {
  const r2 = min(1, x * x + y * y),
    z = sqrt(1 - r2);
  // Light on the underside is focused by the concave side of the stream.
  const fresnel = r2 ** 4,
    upper = -0.55 * x - 0.835 * y,
    facing = upper * 0.56 + z * 0.83;
  const depthTint = 0.52 + 0.26 * y - 0.18 * x + 0.17 * z;
  const edge = 1 - 0.8 * r2 ** 19;
  const rim = 174 * Math.exp(-(((r2 - 0.935) / 0.035) ** 2));
  const sky = 96 * Math.exp(-(((upper - 0.78) * 11) ** 2)) * r2;
  const glint = 205 * max(0, facing) ** 85 + sky + rim;
  const deep = 1 - 0.29 * fresnel;
  return rgb(
    (6 + 63 * depthTint + glint) * edge,
    (115 + 150 * depthTint + glint) * edge * deep,
    (183 + 73 * depthTint + glint) * edge * sqrt(deep),
  );
}
function bead(x, y, z, r, inside) {
  const left = max(0, Math.ceil(x - r)),
    right = min(side - 1, x + r);
  for (let j = max(0, Math.ceil(y - r)); j <= min(side - 1, y + r); j++)
    for (let i = left; i <= right; i++) {
      const u = (i - x) / r,
        v = (j - y) / r,
        d = u * u + v * v;
      if (d >= 1) continue;
      const idx = j * side + i;
      if (z < depth[idx]) continue;
      depth[idx] = z;
      const edge = 1 - 0.72 * d * d * d;
      const point = max(0, 1 - 8 * ((u + 0.33) ** 2 + (v + 0.5) ** 2));
      const bounce = max(0, 1 - 7 * ((u - 0.25) ** 2 + (v - 0.59) ** 2));
      const gleam =
        point * 254 + bounce * 124 + 88 * max(0, 1 - abs(d - 0.68) * 6);
      const k = inside ? 0.76 : 0.98;
      pixels[idx] = rgb(
        (k * (154 + v * 81) + gleam) * edge,
        (217 + v * 36 + gleam) * edge,
        (241 + v * 17 + gleam) * edge,
      );
    }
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
      const base = pool[(v | 0) * N + (u | 0)];
      const dx = q * frequency + shiftX + 0.3 * u + 0.12 * v,
        dy = row * frequency + shiftY + 0.3 * v - 0.14 * u;
      const sparkle =
        cells[((dy & 255) << 8) + (dx & 255)] +
        0.43 *
          cells[
            (((dy * 1.72 - shiftX * 0.94) & 255) << 8) +
              ((dx * 1.72 + shiftY * 1.6) & 255)
          ];
      // Vary absorption with depth and leave a hint of the sky behind the surface.
      const shade = 0.935 + z * 0.073;
      const red = min(255, ((base & 255) + sparkle * 0.91) * shade);
      const green = min(255, (((base >> 8) & 255) + sparkle * 0.85) * shade);
      const blue = min(255, (((base >> 16) & 255) + sparkle * 0.64) * shade);
      pixels[idx] =
        red |
        (green << 8) |
        (blue << 16) |
        (min(255, 235 + sparkle * 0.28 + abs(z) * 4) << 24);
    }
  }
}
function water(t, energy, mx, my, proximity, pulse) {
  shiftX = t * 22;
  shiftY = t * 17;
  frequency = (1.32 / scale) * 115;
  const force = 0.36 * proximity + 0.84 * energy + pulse * 1.3;
  if (!liquid) {
    seed = 312;
    sunlight();
    liquid = new Float32Array(density * cols * stride);
    pool = new Int32Array(N * N);
    for (let i = 0; i < N * N; i++)
      pool[i] = waterColor(
        (((i % N) + 0.5) * 2) / N - 1,
        ((((i / N) | 0) + 0.5) * 2) / N - 1,
      );
    for (let i = 0; i < 360; i++) {
      const a = rand() * tau,
        f = frames[(rand() * rings) | 0];
      drops.push({
        f,
        n: surface(f, a),
        inside: i >= 116,
        radius:
          i >= 116 ? 0.009 + rand() ** 3 * 0.028 : 0.014 + rand() ** 3 * 0.12,
        offset: i >= 116 ? 0.6 : 0.666 + rand() ** 2 * 0.5,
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
      const nx = f.u[0] * c + f.v[0] * s,
        ny = f.u[1] * c + f.v[1] * s,
        nz = f.u[2] * c + f.v[2] * s;
      const dx =
        X(f.p[0] + 0.6 * nx, f.p[1] + 0.6 * ny, f.p[2] + 0.6 * nz) - mx;
      const dy =
        Y(f.p[0] + 0.6 * nx, f.p[1] + 0.6 * ny, f.p[2] + 0.6 * nz) - my;
      const dist = dx * dx + dy * dy;
      const wake = (force * sin(10 * sqrt(dist) - t * 8.5)) / (1 + dist * 0.65);
      const jets = max(
        0,
        sin(q * 1.5 + 1.5 * a + 2 * eddy) + 0.36 * sin(9 * a - 4 * flow) - 0.66,
      );
      const radius =
        0.572 +
        (0.054 + 0.02 * energy) * ripple +
        0.024 * sin(4 * b + 2 * a - t) +
        (0.16 + 0.13 * energy) * jets ** 2 +
        0.11 * wake;
      const tangent =
        0.126 * cos(q) -
        0.082 * sin(w) +
        0.046 * cos(5 * flow + 7 * a) +
        0.13 * wake;
      const crosswave =
        -0.145 * cos(q) - 0.08 * sin(w) + 0.06 * sin(3 * w + 0.4) + 0.06 * wake;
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
  for (const { f, n, radius, offset, phase, inside } of drops) {
    const along = sin(t * 1.92 + phase);
    const d = inside
      ? offset + 0.066 + 0.036 * along
      : min(1.18, offset + 0.11 * along + 0.25 * (pulse + energy));
    const [x, y, z] = project(
      plus(plus(f.p, n, d), f.tangent, inside ? 0.22 * along : 0.11 * along),
    );
    bead(x, y, z, scale * radius * (inside ? 1 : 1 + 0.17 * along), inside);
  }
}
export function render({
  width,
  x,
  y,
  z,
  time,
  id,
  energy = 0,
  bloom = 1,
  mx = 0,
  my = 0,
  proximity = 0,
  pulse = 0,
  buffer,
}) {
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
  if (id === 1) meadow(time, bloom, pulse);
  else if (id === 2) water(time, energy, mx, my, proximity, pulse);
  else galaxy(time, energy, mx, my, proximity, pulse);
  return pixels.buffer;
}
if (typeof self !== "undefined" && typeof document === "undefined") {
  self.onmessage = ({ data }) => {
    const buffer = render(data);
    self.postMessage({ width: data.width, id: data.id, buffer }, [buffer]);
  };
}
