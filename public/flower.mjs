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
    if (x < 1 || y < 1 || x > side - 2 || y > side - 2) continue;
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
  // Scatter a few large specimens with space for their open petals,
  // then sow smaller meadow flowers in the gaps between them.
  // A few sculptural blooms interrupt a field of much smaller florets.
  const kinds = [
    orchid,
    lotus,
    tulip,
    orchid,
    passion,
    hibiscus,
    lotus,
    frangipani,
  ];
  for (let i = 0; i < 234; i++) {
    const big = i < 71,
      kind = big ? kinds[i % kinds.length] : i % 4 === 0 ? cosmos : daisy;
    const r = big
      ? (kind >= orchid ? 0.365 : kind === tulip ? 0.211 : 0.26) +
        0.075 * rand()
      : 0.067 + 0.084 * rand() ** 2;
    for (let attempt = 0; attempt < 42; attempt++) {
      const f = frames[(rand() * rings) | 0],
        n = surface(f, rand() * tau);
      const pos = plus(f.p, n, (big ? 0.703 : 0.68) + rand() * 0.058);
      if (
        flowers.some(
          (b) =>
            (b.pos[0] - pos[0]) ** 2 +
              (b.pos[1] - pos[1]) ** 2 +
              (b.pos[2] - pos[2]) ** 2 <
            ((b.r + r) * (big ? 1.045 : 1)) ** 2,
        )
      )
        continue;
      const axis = norm(plus(n, f.tangent, (rand() - 0.5) * 0.8));
      const u = norm(cross(axis, f.tangent)),
        v = cross(u, axis);
      flowers.push({
        pos,
        n: axis,
        u,
        v,
        kind,
        r,
        phase: rand() * tau,
        count: [12, 7, 5, 6, 12, 5, 0, 6, 0, 0, 19][kind],
      });
      break;
    }
  }
  grassReady = true;
}
// Petals are curved ribbons in each blossom's own tangent frame. Colour ramps
// run from throat to lip, with finer veins recorded once in petal coordinates.
const daisy = 0,
  cosmos = 1,
  hibiscus = 2,
  tulip = 3,
  passion = 4,
  frangipani = 5,
  leaf = 6,
  orchid = 7,
  sepal = 8,
  lip = 9,
  lotus = 10;
const flora = [
  [
    [254, 173, 13],
    [255, 248, 205],
    [255, 255, 251],
  ],
  [
    [115, 10, 77],
    [232, 79, 175],
    [255, 190, 208],
  ],
  [
    [59, 0, 32],
    [237, 15, 63],
    [255, 126, 92],
  ],
  [
    [145, 16, 9],
    [255, 91, 8],
    [255, 220, 76],
  ],
  [
    [108, 15, 107],
    [175, 113, 253],
    [246, 231, 255],
  ],
  [
    [253, 110, 4],
    [255, 216, 26],
    [255, 255, 252],
  ],
  [
    [5, 37, 17],
    [10, 125, 57],
    [173, 214, 49],
  ],
  [
    [111, 0, 67],
    [239, 60, 157],
    [255, 224, 251],
  ],
  [
    [134, 14, 108],
    [208, 69, 197],
    [255, 197, 232],
  ],
  [
    [255, 203, 5],
    [142, 0, 75],
    [255, 243, 248],
  ],
  [
    [148, 16, 9],
    [255, 85, 30],
    [255, 236, 91],
  ],
];
const tissue = flora.map(([throat, body, edge], kind) => {
  const swatch = new Uint32Array(128 * 128);
  for (let j = 0; j < 128; j++)
    for (let i = 0; i < 128; i++) {
      const t = j / 127,
        s = i / 63.5 - 1;
      const veins = cos(35 * s + t * 3 + 2 * sin(s * 7)) * cos(9 * t + s);
      const rib =
        kind === leaf
          ? 0.28 * max(0, 1 - abs(s) * 12) + 0.08 * cos(33 * t - abs(s) * 9)
          : 0.035 * veins +
            0.037 * sin(14 * s - 2 * t) +
            0.07 * s * s -
            0.1 * s;
      const f = max(0, min(1, (t - 0.07 + 0.05 * veins) / 0.45));
      const g =
        kind === frangipani
          ? min(1, t * 1.57 + s * 0.23)
          : min(1, max(0, (t - 0.32) * 1.38 + 0.05 * veins));
      const shine =
        1 +
        rib +
        0.13 * max(0, 1 - abs(0.61 - s) * 6) +
        0.12 * max(0, 1 - (1 - t) * 14);
      // Irregular speckles in the throat, where the petals meet the lip.
      const spot =
        (kind === lip || kind === orchid) &&
        t < 0.63 &&
        sin(t * 52 + s * 6) * cos(s * 19 + sin(t * 38) * 1.3) > 0.71;
      const channel = (k) =>
        spot
          ? [99, 0, 50][k]
          : ((throat[k] + (body[k] - throat[k]) * f) * (1 - g) + edge[k] * g) *
            shine;
      swatch[j * 128 + i] = rgb(channel(0), channel(1), channel(2));
    }
  return swatch;
});
// Two successive rows of a ribbon, packed as screen x, y, z and texture u,v.
const strip = new Float64Array(50);
function petalTriangle(a, b, c, swatch, lit) {
  const m = strip;
  if (m[a + 1] > m[b + 1]) {
    const tmp = b;
    b = a;
    a = tmp;
  }
  if (m[b + 1] > m[c + 1]) {
    const tmp = b;
    b = c;
    c = tmp;
  }
  if (m[a + 1] > m[b + 1]) {
    const tmp = b;
    b = a;
    a = tmp;
  }
  const y = m[a + 1],
    h = m[c + 1] - y;
  const start = max(0, Math.ceil(y)),
    end = min(side, Math.ceil(m[c + 1]));
  if (start >= end) return;
  const x = m[a],
    l = m[b + 1] - y,
    d = m[b] - x,
    w = m[c] - x,
    A = d * h - w * l;
  if (abs(A) < 0.00001) return;
  const dz = m[c + 2] - m[a + 2],
    du = m[c + 3] - m[a + 3],
    dv = m[c + 4] - m[a + 4];
  const sz = ((m[b + 2] - m[a + 2]) * h - dz * l) / A,
    su = ((m[b + 3] - m[a + 3]) * h - du * l) / A,
    sv = ((m[b + 4] - m[a + 4]) * h - dv * l) / A;
  for (let j = start; j < end; j++) {
    const dy = j - y,
      q = dy / h,
      x0 = x + q * w,
      x1 = dy < l ? x + (dy * d) / l : x + d + ((dy - l) * (w - d)) / (h - l);
    const from = max(0, Math.ceil(min(x0, x1))),
      to = min(side, Math.ceil(max(x0, x1))),
      offset = from - x0;
    let z = m[a + 2] + dz * q + sz * offset,
      u = m[a + 3] + du * q + su * offset,
      v = m[a + 4] + dv * q + sv * offset;
    for (
      let i = from, k = j * side + i;
      i < to;
      i++, k++, z += sz, u += su, v += sv
    ) {
      if (depth[k] >= z) continue;
      depth[k] = z;
      const col = swatch[((v | 0) << 7) + (u | 0)];
      pixels[k] = rgb(
        lit * (col & 255),
        lit * ((col >> 8) & 255),
        lit * ((col >> 16) & 255),
      );
    }
  }
}
const outlines = flora.map((_, kind) => {
  const rows = kind === daisy || kind === cosmos ? 6 : 10,
    div = kind < 2 ? 1 : kind === leaf || kind === lotus ? 2 : 4;
  const width = [
    0.145, 0.32, 0.54, 0.46, 0.172, 0.384, 0.237, 0.53, 0.255, 0.38, 0.217,
  ][kind];
  const points = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows,
      fullness =
        sin(PI * t) ** (kind === hibiscus ? 0.34 : kind === leaf ? 0.88 : 0.55);
    for (let i = 0; i <= div; i++) {
      const s = (2 * i) / div - 1;
      let along = t,
        across = s * width * fullness,
        raise = 0.075 * sin(PI * t) + 0.13 * t * t;
      if (kind === orchid) {
        across *= 0.6 + 0.87 * t;
        along += 0.05 * sin(7 * s + 1) * t;
        raise = 0.21 * sin(4.3 * t) + 0.18 * across + 0.1 * cos(s * 5) * t;
      } else if (kind === sepal) {
        raise = 0.04 * sin(5 * t) - 0.086 * t + 0.13 * abs(s) * fullness;
      } else if (kind === lip) {
        along *= 0.65;
        across *= 0.36 + 1.1 * t;
        raise = 0.34 * sin(2.38 * t) + 0.12 * abs(s) + 0.055 * cos(9 * s) * t;
      } else if (kind === lotus) {
        across *= 0.71 + 0.35 * t;
        raise = 0.45 * t * t + 0.13 * abs(s) * fullness;
      } else if (kind === tulip) {
        // A tulip has two interlocking whorls around a deep cup.
        along = 0.63 * sin(1.97 * t) + 0.06 * t;
        across *= 1.11;
        raise = 1.22 * t - 0.09 * s * s * t;
        along -= 0.19 * s * s * fullness;
      } else if (kind === hibiscus) {
        across *= 0.46 + 0.85 * t;
        along += 0.028 * sin(6 * s + 4 * t) * t;
        raise =
          0.28 * sin(t * 2.6) + 0.15 * across + 0.05 * sin(5 * s + t * 2) * t;
      } else if (kind === frangipani) {
        across += 0.18 * t * t;
        raise = 0.24 * t + 0.2 * across + 0.09 * sin(PI * t);
      } else if (kind === leaf) {
        raise = 0.17 * sin(PI * t) + 0.1 * abs(s) * fullness;
      } else if (kind === passion) raise = 0.14 * sin(4 * t);
      points.push(along, across, raise, 63.5 + s * 63, t * 126 + 0.5);
    }
  }
  return { points: new Float32Array(points), div, rows };
});
function unfurl(kind, x, y, z, fx, fy, fz, wx, wy, wz, hx, hy, hz, light) {
  const { points, div, rows } = outlines[kind],
    swatch = tissue[kind];
  let a = 0;
  for (let j = 0; j <= rows; j++) {
    const base = (j & 1) * 25;
    for (let i = 0; i <= div; i++, a += 5) {
      const k = base + i * 5,
        f = points[a],
        w = points[a + 1],
        h = points[a + 2];
      strip[k] = x + fx * f + wx * w + hx * h;
      strip[k + 1] = y + fy * f + wy * w + hy * h;
      strip[k + 2] = z + fz * f + wz * w + hz * h;
      strip[k + 3] = points[a + 3];
      strip[k + 4] = points[a + 4];
      if (i && j) {
        const b = 25 - base + i * 5;
        petalTriangle(b - 5, b, k - 5, swatch, light);
        petalTriangle(k - 5, k, b, swatch, light);
      }
    }
  }
}
function botanical(f, t, bloom, mx, my, near, waves) {
  const { u, v, n, kind, phase, count } = f;
  const nz = Z(...n);
  if (nz < -0.46) return;
  const nx = X(...n),
    ny = Y(...n);
  const [cx, cy, cz] = project(f.pos),
    px = (cx - mid) / scale,
    py = (cy - mid) / scale;
  const dx = px - mx,
    dy = py - my,
    brush = near / (1 + 3.6 * (dx * dx + dy * dy));
  let open = 0;
  for (const w of waves) {
    const age =
      w.age -
      0.114 * sqrt((px - w.x) ** 2 + (py - w.y) ** 2) -
      0.027 * cos(phase);
    if (age > 0 && age < 1.46) {
      const a = age * 4.4;
      open += a * Math.exp(1 - a) * (0.84 + 0.16 * sin(9 * age));
    }
  }
  const nod = 0.033 * sin(1.44 * t + phase) + 0.018 * sin(1.96 * t + px);
  const rise = 0.126 * open + 0.058 * brush;
  const x = cx + scale * (nod * X(...u) + dx * brush * 0.55 + nx * rise),
    y = cy + scale * (nod * Y(...u) + dy * brush * 0.55 + ny * rise),
    z = cz + rise * nz;
  const big = kind >= hibiscus;
  const spread = bloom + (big ? 0.32 : 0.21);
  const reach = min(
    kind >= orchid ? 1.44 : big ? 1.55 : 2.3,
    spread * (big ? 0.86 : 1.05) + 0.7 * brush + 0.86 * open,
  );
  const r = f.r * reach,
    radius = scale * r;
  if (radius < 0.65) return;
  const lum = 0.87 + 0.15 * nz - 0.16 * ny - 0.07 * nx + 0.075 * open;
  const ux = X(...u),
    uy = Y(...u),
    uz = Z(...u),
    vx = X(...v),
    vy = Y(...v),
    vz = Z(...v);
  const bend = min(0.77, max(0, 0.78 - 0.6 * bloom) - 0.14 * open);
  // Each flower rises with its own stem and two paired leaves.
  if (big) {
    const baseX = cx - scale * 0.16 * nx,
      baseY = cy - scale * 0.16 * ny,
      baseZ = cz - 0.16 * nz;
    blade(
      baseX,
      baseY,
      baseZ,
      x - baseX,
      y - baseY,
      z - baseZ,
      0.85,
      0xff327b44,
      0xff39895c,
    );
    for (let i = -1; i <= 1; i += 2) {
      const a = phase + i * 1.34,
        c = cos(a),
        s = sin(a),
        l = (kind >= orchid ? 0.55 : 0.41) + 0.064 * i;
      unfurl(
        leaf,
        baseX,
        baseY,
        baseZ,
        (c * ux + s * vx + nx * 0.42) * scale * l,
        (c * uy + s * vy + ny * 0.42) * scale * l,
        (c * uz + s * vz + nz * 0.42) * l,
        (c * vx - s * ux) * scale * l,
        (c * vy - s * uy) * scale * l,
        (c * vz - s * uz) * l,
        nx * scale * l,
        ny * scale * l,
        nz * l,
        lum,
      );
    }
  }
  for (let i = 0; i < count; i++) {
    // Phalaenopsis symmetry: dorsal and lateral sepals, two wings,
    // and a raised contrasting lip. A lotus spirals toward the center.
    const shape =
      kind === orchid ? (i < 3 ? sepal : i === 5 ? lip : orchid) : kind;
    const tier = kind === lotus ? i / 19 : 0;
    const angle =
      kind === orchid
        ? [0, 2.32, -2.32, 1.23, -1.23, PI][i]
        : kind === lotus
          ? i * 2.39996
          : (tau * i) / count;
    const a = angle + phase + 0.09 * open + 0.055 * nod;
    const c = cos(a),
      s = sin(a);
    const fu = c * ux + s * vx,
      fv = c * uy + s * vy,
      fw = c * uz + s * vz;
    const wu = c * vx - s * ux,
      wv = c * vy - s * uy,
      ww = c * vz - s * uz;
    const alt = i % 2;
    const length =
      kind === tulip
        ? 0.78 + 0.22 * alt + 0.105 * open
        : 1 - tier * 0.63 + 0.047 * sin(a * 3.7 + phase);
    const fold =
      bend +
      tier * 0.46 -
      (shape === sepal ? 0.075 : 0) +
      0.036 * sin(phase * 2 + t * 1.5 + i) +
      (kind === tulip ? 0.032 * alt : 0);
    const h =
      kind === tulip
        ? 0.99 - 0.18 * open - 0.105 * alt
        : 1 + tier * 0.28 - (kind === lotus ? 0.34 * open : 0);
    const light =
      lum *
      (0.957 -
        0.086 * fv +
        0.06 * fw -
        0.075 * alt +
        0.035 * cos(i * 2 + phase));
    unfurl(
      shape,
      x,
      y,
      z,
      (fu * length + nx * fold) * radius,
      (fv * length + ny * fold) * radius,
      (fw * length + nz * fold) * r,
      wu * radius,
      wv * radius,
      ww * r,
      nx * radius * h,
      ny * radius * h,
      nz * r * h,
      light,
    );
  }
  const hz =
    kind === lotus
      ? 0.5
      : kind === orchid
        ? 0.295
        : kind === tulip
          ? 0.52
          : kind === hibiscus
            ? 0.2
            : 0.13;
  const ax = x + radius * nx * hz,
    ay = y + radius * ny * hz,
    az = z + r * nz * hz;
  const button =
    kind === orchid
      ? 0.1
      : kind === passion
        ? 0.27
        : kind === hibiscus
          ? 0.14
          : 0.205;
  disc(
    ax,
    ay,
    az,
    radius * button,
    kind === passion ? 0xff58241a : kind === hibiscus ? 0xff2f053a : 0xff0959cc,
  );
  if (kind === passion) {
    for (let i = 0; i < 32; i++) {
      const c = cos((i * tau) / 32),
        s = sin((i * tau) / 32);
      for (let j = 0; j < 3; j++) {
        const q = 0.23 + 0.135 * j,
          fx = c * ux + s * vx,
          fy = c * uy + s * vy,
          fz = c * uz + s * vz;
        const col = [0xfff8ebff, 0xff7d1550, 0xffffe5fe][j];
        blade(
          ax + radius * fx * q,
          ay + radius * fy * q,
          az + r * fz * q,
          radius * 0.14 * fx,
          radius * 0.14 * fy,
          r * 0.14 * fz,
          0.39,
          col,
          col,
        );
      }
    }
  }
  if (kind === hibiscus) {
    blade(
      ax,
      ay,
      az,
      nx * radius * 0.66,
      ny * radius * 0.66,
      nz * r * 0.66,
      0.98,
      0xff3337ec,
      0xff117bff,
    );
  }
  const dots = kind === orchid ? 5 : big ? 16 : 6;
  for (let j = 0; j < dots; j++) {
    const a = j * 2.39996,
      dr = 0.195 * sqrt(j / dots),
      dx = cos(a) * dr,
      dy = sin(a) * dr;
    const h =
      kind === hibiscus
        ? 0.58 + 0.27 * sin(j * 0.74)
        : 0.07 + 0.067 * cos(j * 0.93);
    disc(
      ax + radius * (ux * dx + vx * dy + nx * h),
      ay + radius * (uy * dx + vy * dy + ny * h),
      az + r * (uz * dx + vz * dy + nz * h),
      max(0.68, radius * (big ? 0.052 : 0.093)),
      j % 3 === 0 ? 0xff2089ff : kind === passion ? 0xff60f1c9 : 0xff5bdbff,
    );
  }
}
function meadow(t, bloom, mx, my, proximity, impacts) {
  if (!grassReady) plant();
  // A solid moss underlayer closes gaps between the fine blade silhouettes.
  for (let i = 0; i < rings; i += 12) {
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
    const l = (28 + q * 77) * light,
      green = (132 + q * 41) * light,
      blue = (22 + 51 * (1 - q)) * light;
    const dx = stems[i + 3] + wind * (0.3 + 0.7 * q),
      dy = stems[i + 4],
      dz = stems[i + 5];
    const u = X(x, y, z),
      v = Y(x, y, z),
      lx = u - mx,
      ly = v - my;
    const sweep = (proximity * 0.21) / (0.16 + lx * lx + ly * ly);
    blade(
      mid + scale * u,
      mid + scale * v,
      Z(x, y, z),
      scale * (X(dx, dy, dz) + sweep * lx),
      scale * (Y(dx, dy, dz) + sweep * ly),
      Z(dx, dy, dz),
      r,
      rgb(l * 0.49, green * 0.65, blue * 0.64),
      rgb(l, green, blue),
    );
  }
  for (const flower of flowers)
    botanical(flower, t, bloom, mx, my, proximity, impacts);
}

// Fine constellations orbit the same centreline in braided streams.
// Positions and colour travel together rather than sparkling randomly each frame.
let stars, orbit;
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
function along(index, frac) {
  return orbit[index] + frac * (orbit[index + 9] - orbit[index]);
}
function galaxy(t, energy, mx, my, proximity, pulse, impacts) {
  if (!stars) {
    // Pack each centre and its two radial axes contiguously. Duplicate the
    // first ring at the seam so a moving strand can interpolate across it.
    orbit = new Float32Array((rings + 1) * 9);
    for (let j = 0; j <= rings; j++) {
      const { p, u, v } = frames[j % rings];
      orbit.set(p, j * 9);
      orbit.set(u, j * 9 + 3);
      orbit.set(v, j * 9 + 6);
    }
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
  const bursts = impacts.filter((w) => w.age < 2);
  const spin = t * 0.53,
    force = 0.77 * proximity + 1.5 * energy + 0.5 * pulse;
  for (let i = 0; i < stars.length; i += 10) {
    const kind = stars[i + 9],
      loose = kind === 2;
    const pos = (stars[i] + t * (loose ? 46 : kind ? 35 : 28)) % rings;
    const j = pos | 0,
      base = j * 9,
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
    // Interpolate the radial basis, too. Snapping the normals to each
    // successive ring made the outermost particles visibly jump.

    const vx = along(base + 3, frac) * c + along(base + 6, frac) * s,
      vy = along(base + 4, frac) * c + along(base + 7, frac) * s,
      vz = along(base + 5, frac) * c + along(base + 8, frac) * s;
    const x = along(base + 0, frac) + vx,
      y = along(base + 1, frac) + vy,
      z = along(base + 2, frac) + vz;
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
    let flare = 0,
      trailX = 0,
      trailY = 0;
    for (let k = 0; k < bursts.length; k++) {
      const w = bursts[k],
        dx = px - w.x,
        dy = py - w.y;
      const d = sqrt(dx * dx + dy * dy + 0.06);
      // The shock front reaches the nearest stars first. It winds into
      // spirals on the return, revealing the gaps between the nine strands.
      const age = w.age - d * 0.064;
      if (age <= 0 || age >= 1.53) continue;
      const lift = 1 - 1 / (1 + age * (8 + 64 * age));
      const fraction = age / 1.53;
      const settle = 1 - fraction * (0.52 + 0.48 * fraction);
      const spread = lift * settle * settle;
      const near = 1 / (1 + d * 0.24);
      const reach =
        spread * (1.1 + 1.7 * near) * (loose ? 1.63 : kind ? 0.88 : 0.76);
      const direction =
        phase + w.seed * 0.57 + age * (1.5 + stars[i + 7] * 1.27);
      const dc = loose ? 1 : kind ? 0.34 : 0.17;
      const spiral = 0.62 + 0.31 * cos(phase);
      const sx =
        reach *
        ((0.47 * dx) / d + dc * cos(direction) - py * spiral + vx * 0.48);
      const sy =
        reach *
        ((0.47 * dy) / d + dc * sin(direction) + px * spiral + vy * 0.48);
      px += sx;
      py += sy;
      pz += reach * 0.59 * wave;
      trailX += sx;
      trailY += sy;
      flare += max(0, 1 - age * 3.6) * near + spread * 0.5;
    }
    if (flare) {
      // Bend the stream back before the canvas edge, with continuous velocity.
      const bound = sqrt(px * px + py * py);
      const impact = min(1, (abs(trailX) + abs(trailY)) * 1.72);
      const edge = 3.9 - impact * (1.37 - wave * 0.34);
      if (bound > edge) {
        const s =
          (edge +
            (3.91 - edge) * (1 - Math.exp(-(bound - edge) / (3.91 - edge)))) /
          bound;
        const curl = (bound - edge) * 0.48,
          c = cos(curl),
          f = sin(curl),
          tx = px;
        px = s * (c * px - f * py);
        py = s * (f * tx + c * py);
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
    const q =
      shine +
      min(1.2, flare) * (kind ? 148 : 52) +
      min(halo * 12, 75) +
      glint * (loose ? 126 : 37);
    const red = gain * stars[i + 4] + q,
      green = gain * stars[i + 5] + q,
      blue = gain * stars[i + 6] + q;
    if (flare > 0.04 && kind && i % 60 === 0) {
      const span = (scale * 0.032) / max(1, (abs(trailX) + abs(trailY)) * 0.46);
      for (let j = 1; j <= 9; j++) {
        const s = 1 - j * 0.097;
        disc(
          px - j * span * trailX,
          py - j * span * trailY,
          pz - 0.01 * j,
          max(0.4, s * size),
          rgb(red * s + 28, green * s + 15, blue * s + 57),
        );
      }
    }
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
const density = 256,
  cols = 40,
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
  // A diffuse sky transmits through a shallow aqua core. At grazing
  // incidence the underside turns deep teal, then catches a narrow white lip.
  const sun = -0.51 * x - 0.86 * y,
    side = 0.86 * x - 0.51 * y;
  const soft = Math.exp(-((sun - 0.29) ** 2) * 7) * (0.5 + 0.5 * z);
  const band = Math.exp(-((r2 - 0.76 + sun * 0.078) ** 2) * 42);
  const sky =
    Math.exp(-((sun - 0.61 + side * 0.19) ** 2) * 98) * (0.7 + 0.3 * z);
  const refract = Math.exp(-((sun + 0.62 + side * 0.14) ** 2) * 45);
  const lip = Math.exp(-((r2 - 0.942) ** 2) * 780);
  const glint =
    133 * sky +
    167 * lip +
    61 * refract +
    155 * max(0, sun * 0.5 + z * 0.866) ** 140;
  const depth = 1 - 0.62 * band - 0.27 * r2;
  const c = rgb(
    (15 + soft * 123 + z * 26) * depth + glint,
    (168 + soft * 64 + z * 21) * (0.38 + 0.62 * depth) + glint,
    (201 + soft * 42 + z * 8) * (0.54 + 0.46 * depth) + glint,
  );
  return (c & 0xffffff) | (min(255, 165 + 85 * r2 + glint * 0.43) << 24);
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
      const edge = 1 - 0.42 * d * d * d;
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
  if (
    (m[j] - m[i]) * (m[k + 1] - m[i + 1]) -
      (m[k] - m[i]) * (m[j + 1] - m[i + 1]) >=
    0
  )
    return;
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
  const end = min(side, Math.ceil(y + h)),
    dz = m[c + 2] - m[a + 2],
    du = m[c + 3] - m[a + 3],
    dv = m[c + 4] - m[a + 4];
  const sz = ((m[b + 2] - m[a + 2]) * h - dz * l) / area,
    su = ((m[b + 3] - m[a + 3]) * h - du * l) / area,
    sv = ((m[b + 4] - m[a + 4]) * h - dv * l) / area;
  for (let row = max(0, Math.ceil(y)); row < end; row++) {
    const dy = row - y,
      ratio = dy / h;
    const x0 = x + ratio * w,
      x1 = dy < l ? x + (d * dy) / l : x + d + ((w - d) * (dy - l)) / (h - l);
    const start = max(0, Math.ceil(min(x0, x1))),
      stop = min(side, Math.ceil(max(x0, x1))),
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
      const dx = q * frequency + shiftX + 0.17 * u + 0.08 * v,
        dy = row * frequency + shiftY + 0.16 * v - 0.07 * u;
      const sparkle =
        cells[((dy & 255) << 8) + (dx & 255)] *
        (0.29 + (0.37 * (base & 255)) / 255);
      const shade = 0.955 + z * 0.066;
      const red = min(255, ((base & 255) + sparkle * 0.91) * shade);
      const green = min(255, (((base >> 8) & 255) + sparkle * 0.85) * shade);
      const blue = min(255, (((base >> 16) & 255) + sparkle * 0.64) * shade);
      pixels[idx] =
        red |
        (green << 8) |
        (blue << 16) |
        (min(255, (base >>> 24) + sparkle * 0.55 + abs(z) * 7) << 24);
    }
  }
}
// A short pressure well breaks the surface, then narrows as the displaced
// water returns. The travelling wave continues after the cavity seals.
function poolWaves(impacts) {
  return impacts
    .filter((w) => w.age < 1.8)
    .map(({ x, y, age, seed }) => {
      const rise = min(1, age * 11);
      const decay = max(0, 1 - age / 1.8);
      return {
        x,
        y,
        age,
        seed,
        pressure: rise * max(0, 1 - age / 0.69) ** 1.4,
        front: age * 4.75,
        amplitude: rise * decay * decay,
      };
    });
}
function breakSurface({ x, y, age, pressure, seed }) {
  const r = scale * pressure * 0.6;
  if (r < 1.5) return;
  const px = mid + scale * x,
    py = mid + scale * y;
  const bound = r * 1.18;
  for (let j = max(0, Math.ceil(py - bound)); j < min(side, py + bound); j++) {
    for (
      let i = max(0, Math.ceil(px - bound)), k = i + j * side;
      i < min(side, px + bound);
      i++, k++
    ) {
      if (!pixels[k]) continue;
      const dx = (i - px) / r,
        dy = (j - py) / r,
        d2 = dx * dx + dy * dy;
      if (d2 > 1.4) continue;
      const a = Math.atan2(dy, dx);
      const edge =
        sqrt(d2) -
        0.87 -
        0.043 * sin(5 * a + seed + age * 9) -
        0.097 * sin(3 * a - age * 6);
      if (edge < 0) {
        pixels[k] = 0;
        depth[k] = -8;
      } else if (edge < 0.17) {
        const f = max(0, 1 - edge / 0.17),
          glint = f * (0.5 + 0.5 * sin(a * 2 - 1.3));
        const l = 240 * glint * glint + 82 * max(0, 1 - abs(edge - 0.041) * 42);
        const col = pixels[k];
        pixels[k] = rgb(
          (col & 255) * (1 - f) + l,
          ((col >> 8) & 255) * (1 - f) + 121 * f + l,
          ((col >> 16) & 255) * (1 - f) + 187 * f + l,
        );
      }
    }
  }
}
// Each column shares the same wave phase all the way around the tube.
const swell = new Float64Array(cols),
  drift = new Float64Array(cols);
function water(t, energy, mx, my, proximity, pulse, impacts) {
  for (let j = 0; j < cols; j++) {
    const a = (tau * j) / cols;
    swell[j] = sin(4 * a + t);
    drift[j] = cos(a * 3 - t);
  }
  shiftX = t * 12;
  shiftY = t * 9;
  frequency = 72 / scale;
  const waves = poolWaves(impacts);
  const force = 0.29 * proximity + 0.72 * energy;
  const pressing = energy * 0.52 + proximity * 0.16;
  const disturbed = force > 1e-6 || waves.length > 0;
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
    for (let i = 0; i < 160; i++) {
      const a = rand() * tau,
        f = frames[(rand() * rings) | 0];
      drops.push({
        f,
        n: surface(f, a),
        inside: i >= 25,
        radius:
          i >= 25 ? 0.009 + rand() ** 3 * 0.028 : 0.012 + rand() ** 3 * 0.069,
        offset: i >= 25 ? 0.6 : 0.666 + rand() ** 2 * 0.5,
        phase: rand() * tau,
      });
    }
  }
  const m = liquid;
  for (let i = 0; i < density; i++) {
    const f = frames[Math.round((i * rings) / density)],
      b = (tau * i) / density;
    const flow = t * 1.22 - 8 * b,
      eddy = sin(b * 9 + 0.89 * t),
      crestOffset = 2 * sin(b * 5 - t);
    for (let j = 0; j < cols; j++) {
      const a = (tau * j) / cols,
        c = cos(a),
        s = sin(a),
        p = (i * cols + j) * stride;
      const q = flow + 3 * a + 1.4 * eddy + swell[j];
      const w = 2 * flow - 5 * a + crestOffset + drift[j];
      const ripple = 0.73 * sin(q) + 0.29 * cos(w);
      const nx = f.u[0] * c + f.v[0] * s,
        ny = f.u[1] * c + f.v[1] * s,
        nz = f.u[2] * c + f.v[2] * s;
      let chop = 0,
        pushX = 0,
        pushY = 0,
        tiltX = 0,
        tiltY = 0,
        wake = 0;
      if (disturbed) {
        const dx =
          X(f.p[0] + 0.6 * nx, f.p[1] + 0.6 * ny, f.p[2] + 0.6 * nz) - mx;
        const dy =
          Y(f.p[0] + 0.6 * nx, f.p[1] + 0.6 * ny, f.p[2] + 0.6 * nz) - my;
        const dist = dx * dx + dy * dy;
        wake = (force * sin(10 * sqrt(dist) - t * 8.5)) / (1 + dist * 0.65);
        const surge = pressing / (0.36 + dist * dist);
        pushX = dx * surge;
        pushY = dy * surge;
        for (let k = 0; k < waves.length; k++) {
          const w = waves[k],
            px = dx + mx - w.x,
            py = dy + my - w.y;
          const d2 = px * px + py * py,
            d = sqrt(d2 + 0.0001);
          const phase = d - w.front;
          const env = w.amplitude / (1 + 2.75 * phase * phase);
          const crest = sin(phase * 7) * env;
          // Surface tension draws a scalloped lip around the splash.
          const thrust = w.pressure / (0.11 + d2 * 1.56 + d2 * d2 * 0.64);
          const push = thrust + 0.12 * crest;
          pushX += px * push;
          pushY += py * push;
          chop += 0.21 * crest + 0.07 * thrust;
          const slope = (0.68 * cos(phase * 7) * env - 0.215 * thrust) / d;
          tiltX += slope * px;
          tiltY += slope * py;
        }
      }
      const jets = max(
        0,
        sin(q * 1.5 + 1.5 * a + 2 * eddy) + 0.36 * sin(9 * a - 4 * flow) - 0.66,
      );
      const radius =
        0.572 +
        (0.038 + 0.02 * energy) * ripple +
        0.024 * sin(4 * b + 2 * a - t) +
        (0.045 + 0.15 * energy) * jets ** 2 +
        0.11 * wake +
        chop;
      const tangent =
        0.081 * cos(q) -
        0.055 * sin(w) +
        0.016 * cos(5 * flow + 7 * a) +
        0.13 * wake;
      const crosswave =
        -0.089 * cos(q) -
        0.054 * sin(w) +
        0.019 * sin(3 * w + 0.4) +
        0.06 * wake;
      const u = c - crosswave * s,
        v = s + crosswave * c;
      let x = f.p[0] + radius * nx;
      let y = f.p[1] + radius * ny;
      let z = f.p[2] + radius * nz;
      const weight = 1 / sqrt(1 + 0.65 * (pushX * pushX + pushY * pushY));
      m[p] = mid + scale * (X(x, y, z) + weight * pushX);
      m[p + 1] = mid + scale * (Y(x, y, z) + weight * pushY);
      m[p + 2] = Z(x, y, z);
      x = tangent * f.tangent[0] + f.u[0] * u + f.v[0] * v;
      y = tangent * f.tangent[1] + f.u[1] * u + f.v[1] * v;
      z = tangent * f.tangent[2] + f.u[2] * u + f.v[2] * v;
      const rx = X(x, y, z) - tiltX,
        ry = Y(x, y, z) - tiltY,
        rz = Z(x, y, z);
      const inv = (N * 0.5 - 1) / sqrt(0.000001 + rx * rx + ry * ry + rz * rz);
      m[p + 3] = N * 0.5 + inv * rx;
      m[p + 4] = N * 0.5 + inv * ry;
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
  for (const w of waves) breakSurface(w);
  for (const { f, n, radius, offset, phase, inside } of drops) {
    const along = sin(t * 1.92 + phase);
    const d = inside
      ? offset + 0.066 + 0.036 * along
      : min(1.18, offset + 0.11 * along + 0.25 * (pulse + energy));
    const [x, y, z] = project(
      plus(plus(f.p, n, d), f.tangent, inside ? 0.22 * along : 0.11 * along),
    );
    if (inside && !pixels[Math.round(x) + side * Math.round(y)]) continue;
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
  impacts = [],
  buffer,
}) {
  if (side !== width) {
    side = width;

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
  // Give the tallest tulips room to open even in an edge-on pose.
  const field = id === 1 ? 8.85 : 8.04;
  scale = side / field;
  if (id === 1) {
    const ratio = field / 8.04;
    meadow(
      time,
      bloom,
      mx * ratio,
      my * ratio,
      proximity,
      impacts.map((w) => ({ ...w, x: w.x * ratio, y: w.y * ratio })),
    );
  } else if (id === 2) water(time, energy, mx, my, proximity, pulse, impacts);
  else galaxy(time, energy, mx, my, proximity, pulse, impacts);
  return pixels.buffer;
}
if (typeof self !== "undefined" && typeof document === "undefined") {
  self.onmessage = ({ data }) => {
    const buffer = render(data);
    self.postMessage({ width: data.width, id: data.id, buffer }, [buffer]);
  };
}
