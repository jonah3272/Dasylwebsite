(() => {
  /* Software rendering for browsers that disable WebGL. Draw the same swept
   tube as glass.ts, with a depth buffer and per-pixel studio reflections.
   This worker owns its own pixels. The UI never waits for it to finish. */
  const hero = self.name === "bloom";
  const tau = 2 * Math.PI;
  const rings = 300,
    sides = hero ? 64 : 48;
  const stride = 7;
  const mesh = new Float32Array(rings * sides * stride);
  const path = new Float64Array(rings * 3);
  const normals = new Float64Array(sides * 2);
  for (let i = 0; i < sides; i++) {
    normals[2 * i] = Math.cos((tau * i) / sides);
    normals[2 * i + 1] = Math.sin((tau * i) / sides);
  }

  // Equal-area normal projection keeps precision along the silhouette.
  // The first three channels give colored base, white light and film phase.
  const N = hero ? 896 : 768,
    L = (N - 4) / 2,
    M = N / 2;
  // All 6 light channels and the interference phase fit in one 8-byte lookup.
  // Quantize after lighting calculations so a bloom worker uses 6 MB instead of 25 MB.
  const environment = hero
    ? new Uint8ClampedArray(N * N * 8)
    : new Float32Array(N * N * 3);
  const optical = hero ? new Uint16Array(environment.buffer) : null;
  const tint = new Float32Array(4096 * 3);
  const smooth = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const strip = (v, w, b) => 1 - smooth(w, w + b, Math.abs(v));
  function studioLights() {
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const u = (i - M) / L,
          v = (j - M) / L,
          d = u * u + v * v;
        const k = (j * N + i) * 3;
        if (d > 1) {
          environment[k + 1] = 0.46;
          continue;
        }
        const z = 1 - d,
          nx = u * Math.sqrt(1 + z),
          ny = v * Math.sqrt(1 + z);
        const x = 2 * z * nx,
          y = 2 * z * ny,
          rz = 2 * z * z - 1;
        const wave = y + 0.19 * Math.sin(4 * x + 1.25 * rz) + 0.15 * x;
        let sky =
          0.18 +
          0.82 * smooth(-0.65, 0.03, wave) +
          0.67 * strip(wave + 0.85, 0.1, 0.25);
        sky *= 1 - 0.94 * strip(wave + 0.36, 0.057, 0.117);
        sky *= 1 - 0.86 * strip(x - 0.79 + 0.22 * y, 0.052, 0.113);
        sky *= 1 - 0.73 * strip(wave - 0.31, 0.022, 0.082);
        let white =
          0.86 * strip(wave - 0.64, 0.059, 0.22) +
          0.7 * strip(wave + 0.62, 0.013, 0.065);
        white +=
          1.45 *
          strip(x + 0.67 + 0.22 * y + 0.09 * rz, 0.068, 0.14) *
          smooth(-0.35, 0.3, rz);
        white +=
          0.9 * strip(wave + 0.21, 0.005, 0.04) +
          1.2 * strip(x - 0.89 + 0.23 * y, 0.012, 0.028);
        const rim = smooth(0.52, 0.9, d);
        environment[k] = sky * (1 - 0.94 * rim);
        environment[k + 1] =
          white * (1 - 0.94 * rim) +
          0.79 * strip(d - 0.65, 0.021, 0.06) +
          0.5 * smooth(0.86, 0.99, d);
        environment[k + 2] =
          ((1.7 * nx + 2 * ny + 3.3 * d + 0.75 * wave) * 4096) / tau;
      }
  }
  // Precompute the homepage studio lights once. Only the film's phase,
  // surface normals and projected positions change as the flower turns.
  const response = new Uint8Array(4096);
  function bloomLights() {
    for (let i = 0; i < response.length; i++) {
      const value = i / 1024;
      response[i] = Math.min(
        255,
        Math.round(
          255 * (value / (1 + 0.79 * Math.max(0, value - 0.89)) + 0.021),
        ),
      );
    }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = (i - M + 0.5) / L,
          b = (j - M + 0.5) / L;
        const rim = Math.min(1, a * a + b * b),
          nz = 1 - rim;
        const nx = a * Math.sqrt(1 + nz),
          ny = b * Math.sqrt(1 + nz);
        const x = 2 * nz * nx,
          y = 2 * nz * ny,
          z = 2 * nz * nz - 1;
        const v = y + 0.17 * Math.sin(3.5 * x + 0.9 * z) + 0.17 * x;
        const u = x - 0.19 * y + 0.12 * z;
        const m = smooth(-0.46, 0.29, v);
        const floor = strip(v + 0.85, 0.055, 0.29),
          band = Math.cos(8 * v + 2 * x);
        const shade =
          (1 - 0.94 * strip(v + 0.32, 0.084, 0.103)) *
          (1 - 0.78 * strip(u - 0.68, 0.045, 0.105)) *
          (1 - 0.76 * strip(v - 0.35, 0.02, 0.074)) *
          (1 - 0.57 * strip(0.23 + x - 0.42 * y - 0.76 * z, 0.047, 0.104));
        const strip1 = strip(v + 0.55, 0.009, 0.073);
        const blue = strip(v + 0.28, 0.018, 0.15);
        const aqua = strip(v + 0.69, 0.01, 0.096) * smooth(-0.96, 0.05, x);
        const copper =
          strip(x + 0.44 + 0.41 * y, 0.012, 0.12) * smooth(-0.02, 0.7, y);
        let h =
          0.86 * strip(v - 0.65, 0.058, 0.138) +
          0.74 * strip(v + 0.62, 0.017, 0.047);
        h +=
          1.12 *
          strip(x + 0.68 + 0.24 * y + 0.09 * z, 0.065, 0.103) *
          smooth(-0.62, 0.1, z);
        h +=
          0.94 * strip(v + 0.21, 0.009, 0.033) +
          1.08 * strip(x - 0.89 + 0.23 * y, 0.01, 0.04);
        h +=
          0.86 * strip(v - 0.48, 0.005, 0.028) +
          0.58 * strip(v + 0.465, 0.003, 0.028);
        h += 0.42 * strip(x + 0.37 + 0.36 * y + 0.21 * z, 0.006, 0.037);
        h += 0.36 * strip(v - 0.105, 0.046, 0.16) * smooth(-0.55, 0.2, z);
        h += 0.55 * strip(v - 0.008, 0.009, 0.017) * smooth(-0.4, 0.4, z);
        const key = Math.min(h, 1);
        const rimDark = 0.92 * smooth(0.56, 0.885, rim);
        const silver = strip(rim - 0.68, 0.014, 0.066),
          edge = smooth(0.89, 0.98, rim);
        const core = smooth(0.62, 1.15, h) * (1 - smooth(0.43, 0.77, rim));
        const mask = (1 - key) * (1 - rimDark),
          spec = key * (1 - rimDark);
        const k = (j * N + i) * 8;
        environment[k] = Math.round(
          184 *
            (((0.06 + 0.89 * m + 0.036 * band + 0.72 * floor) * shade +
              0.29 * strip1) *
              mask),
        );
        environment[k + 1] = Math.round(
          184 *
            (((0.062 + 0.948 * m + 0.055 * band + 0.73 * floor) * shade +
              0.31 * strip1) *
              mask),
        );
        environment[k + 2] = Math.round(
          184 *
            (((0.135 + 0.925 * m + 0.076 * band + 0.76 * floor) * shade +
              0.32 * strip1) *
              mask),
        );
        environment[k + 3] = Math.round(
          184 *
            ((0.055 * blue + 0.14 * aqua + 0.95 * copper) * mask +
              spec +
              0.036 * rimDark +
              0.58 * silver +
              0.42 * edge +
              0.22 * core),
        );
        environment[k + 4] = Math.round(
          184 *
            ((0.043 * blue + 0.72 * aqua + 0.55 * copper) * mask +
              spec +
              0.046 * rimDark +
              0.68 * silver +
              0.43 * edge +
              0.23 * core),
        );
        environment[k + 5] = Math.round(
          184 *
            ((0.125 * blue + 0.91 * aqua + 0.26 * copper) * mask +
              spec +
              0.084 * rimDark +
              0.82 * silver +
              0.45 * edge +
              0.26 * core),
        );
        // Store a four-bit estimate of the covered fraction at the silhouette.
        const coverage = Math.min(15, Math.round(15 * (0.13 + 32 * nz * nz)));
        optical[(k >> 1) + 3] =
          (coverage << 12) |
          (Math.round(
            ((1.8 * nx + 1.95 * ny + 3.16 * rim + 0.85 * v) * 4096) / tau,
          ) &
            4095);
      }
  }
  if (hero) bloomLights();
  else studioLights();
  let palette = "";
  function coat(hue) {
    if (palette === hue.join()) return;
    palette = hue.join();
    for (let i = 0; i < 4096; i++) {
      const h = (tau * i) / 4096;
      const r = 0.52 + 0.48 * Math.cos(h + hue[0]);
      const g = 0.52 + 0.48 * Math.cos(h + hue[1]) + 0.22 * r;
      const b = 0.52 + 0.48 * Math.cos(h + hue[2]) + 0.11 * g;
      if (hero) {
        tint[3 * i] = 0.336 + 0.836 * r;
        tint[3 * i + 1] = 0.336 + 0.836 * g;
        tint[3 * i + 2] = 0.336 + 0.836 * b;
        continue;
      }
      tint[i * 3] = 255 * (0.725 * r + 0.275 * 0.91);
      tint[i * 3 + 1] = 255 * (0.725 * g + 0.275 * 0.96);
      tint[i * 3 + 2] = 255 * (0.725 * b + 0.275);
    }
  }
  // For a rigid bloom, local occlusion stays constant as it rotates.
  let lit = false;
  function build(form, ax, ay, az, local = 0, field) {
    const touching = hero && field && (field.pull > 0.002 || field.age < 1.65);
    const impulse = touching
      ? (1 - smooth(0.56, 1.65, field.age)) * smooth(0, 0.095, field.age)
      : 0;
    const cl = Math.cos(local),
      sl = Math.sin(local);
    const w0 = Math.max(0, 1 - Math.min(form, 3 - form)),
      w1 = Math.max(0, 1 - Math.abs(form - 1)),
      w2 = 1 - w0 - w1;
    const radius = 0.81 * w0 + 0.6 * w1 + 0.9 * w2;
    const cx = Math.cos(ax),
      sx = Math.sin(ax),
      cy = Math.cos(ay),
      sy = Math.sin(ay),
      cz = Math.cos(az),
      sz = Math.sin(az);
    for (let i = 0; i < rings; i++) {
      const t = (tau * i) / rings,
        c = Math.cos(t),
        s = Math.sin(t),
        r = 2.04 + 0.82 * Math.cos(5 * t);
      const shift = hero ? 0.108 * Math.sin(5 * t) : 0;
      const a0 =
        shift * s + w0 * (s + 2 * Math.sin(2 * t)) + w1 * r * c + w2 * 2.85 * c;
      const b0 =
        -shift * c +
        w0 * (c - 2 * Math.cos(2 * t)) +
        w1 * r * s +
        w2 * 1.69 * Math.sin(2 * t);
      const a = a0 * cl - b0 * sl,
        b = a0 * sl + b0 * cl;
      const h =
        -w0 * 1.04 * Math.sin(3 * t) +
        w1 * (hero ? 0.79 : 0.62) * Math.sin(5 * t) +
        w2 * 1.02 * s;
      const y = b * cx - h * sx,
        z = b * sx + h * cx,
        x = a * cy - z * sy;
      path[i * 3] = x * cz - y * sz;
      path[i * 3 + 1] = x * sz + y * cz;
      path[i * 3 + 2] = a * sy + z * cy;
    }
    const scale = size / 8.04;
    for (let i = 0; i < rings; i++) {
      const p = i * 3,
        f = ((i + 1) % rings) * 3,
        b = ((i + rings - 1) % rings) * 3;
      let ax = path[f] - path[b],
        ay = path[f + 1] - path[b + 1],
        az = path[f + 2] - path[b + 2];
      const il = 1 / Math.max(1e-9, Math.sqrt(ax * ax + ay * ay + az * az));
      ax *= il;
      ay *= il;
      az *= il;
      // Rotate the normal reference with the object to prevent frame flips.
      const rz = cx * cy;
      const ex = -cx * sy * cz + sx * sz,
        ey = -cx * sy * sz - sx * cz;
      let ux = ay * rz - az * ey,
        uy = az * ex - ax * rz,
        uz = ax * ey - ay * ex;
      const inv = 1 / Math.max(1e-8, Math.sqrt(ux * ux + uy * uy + uz * uz));
      ux *= inv;
      uy *= inv;
      uz *= inv;
      const vx = uy * az - uz * ay,
        vy = uz * ax - ux * az,
        vz = ux * ay - uy * ax;
      for (let j = 0; j < sides; j++) {
        const c = normals[j * 2],
          s = normals[j * 2 + 1];
        const nx = c * ux + s * vx,
          ny = c * uy + s * vy,
          nz = c * uz + s * vz;
        const x = path[p] + radius * nx,
          y = path[p + 1] + radius * ny,
          z = path[p + 2] + radius * nz;
        const a = (i * sides + j) * stride;
        mesh[a] = size * 0.5 + x * scale;
        mesh[a + 1] = size * 0.5 - y * scale;
        mesh[a + 2] = z;
        let rx = nx,
          ry = ny,
          rz = nz;
        if (touching) {
          const dx = field.x - x,
            dy = field.y - y,
            pull = field.pull / (1 + 1.8 * (dx * dx + dy * dy));
          mesh[a] += scale * 0.63 * pull * dx;
          mesh[a + 1] -= scale * 0.63 * pull * dy;
          rx -= 0.68 * pull * dx;
          ry -= 0.68 * pull * dy;
          if (impulse) {
            const px = x - field.ax,
              py = y - field.ay,
              d = Math.max(0.001, Math.sqrt(px * px + py * py)),
              q = d - 5.4 * field.age;
            const env = impulse / (1 + 1.6 * q * q),
              dr = 0.21 * env * Math.sin(5 * q),
              slope = (0.74 * env * Math.cos(5 * q)) / d;
            mesh[a] += scale * nx * dr;
            mesh[a + 1] -= scale * ny * dr;
            mesh[a + 2] += nz * dr;
            rx -= slope * px;
            ry -= slope * py;
          }
          const k =
            1 / Math.max(0.00001, Math.sqrt(rx * rx + ry * ry + rz * rz));
          rx *= k;
          ry *= k;
          rz *= k;
        }
        const project = L / Math.sqrt(Math.max(0.7, 1 + rz));
        mesh[a + 3] = M + project * rx;
        mesh[a + 4] = M + project * ry;
        mesh[a + 6] = rz;
        if (hero && lit) continue;
        let occlusion = 0;
        for (let k = 0; k < path.length; k += 57) {
          const key = hero ? 3 * Math.round(((k / 57) * rings) / 16) : k;
          const dx = path[key] - x,
            dy = path[key + 1] - y,
            dz = path[key + 2] - z;
          const dot = dx * nx + dy * ny + dz * nz;
          if (dot > 0) {
            const d = dx * dx + dy * dy + dz * dz;
            occlusion += dot / (Math.sqrt(d) * (d + 0.19));
          }
        }
        mesh[a + 5] = 1 / (1 + occlusion * 0.96);
        if (hero) mesh[a + 5] = (1024 / 184) * (0.29 + 0.742 * mesh[a + 5]);
      }
    }
  }
  let edges = 0;
  const contour = hero ? new Uint32Array(131072) : null;
  let size = 0,
    depth,
    rgba,
    pixels,
    phase,
    step;
  function triangle(a, b, c) {
    if (mesh[a + 6] < -0.1 && mesh[b + 6] < -0.1 && mesh[c + 6] < -0.1) return;
    let temp;
    if (mesh[a + 1] > mesh[b + 1]) {
      temp = a;
      a = b;
      b = temp;
    }
    if (mesh[b + 1] > mesh[c + 1]) {
      temp = b;
      b = c;
      c = temp;
    }
    if (mesh[a + 1] > mesh[b + 1]) {
      temp = a;
      a = b;
      b = temp;
    }
    const x0 = mesh[a],
      y0 = mesh[a + 1],
      y1 = mesh[b + 1],
      y2 = mesh[c + 1];
    const dx1 = mesh[b] - x0,
      dx2 = mesh[c] - x0,
      dy1 = y1 - y0,
      dy2 = y2 - y0;
    const area = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(area) < 0.00001) return;
    const from = Math.max(0, Math.ceil(y0)),
      end = Math.min(size, Math.ceil(y2));
    if (from >= end) return;
    const f = dy2 / area,
      h = -dy1 / area;
    const dz1 = mesh[b + 2] - mesh[a + 2],
      dz2 = mesh[c + 2] - mesh[a + 2];
    const du1 = mesh[b + 3] - mesh[a + 3],
      du2 = mesh[c + 3] - mesh[a + 3];
    const dv1 = mesh[b + 4] - mesh[a + 4],
      dv2 = mesh[c + 4] - mesh[a + 4];
    const dl1 = mesh[b + 5] - mesh[a + 5],
      dl2 = mesh[c + 5] - mesh[a + 5];
    const dz = f * dz1 + h * dz2,
      du = f * du1 + h * du2,
      dv = f * dv1 + h * dv2,
      dl = f * dl1 + h * dl2;
    for (let y = from; y < end; y++) {
      const t = (y - y0) / dy2;
      const edge = x0 + dx2 * t;
      const side =
        y < y1
          ? x0 + (dx1 * (y - y0)) / dy1
          : mesh[b] + ((dx2 - dx1) * (y - y1)) / (y2 - y1);
      const left = Math.max(0, Math.ceil(Math.min(edge, side)));
      const right = Math.min(size, Math.ceil(Math.max(edge, side)));
      const offset = left - edge;
      let z = mesh[a + 2] + t * dz2 + dz * offset,
        u = mesh[a + 3] + t * du2 + du * offset;
      let v = mesh[a + 4] + t * dv2 + dv * offset,
        l = mesh[a + 5] + t * dl2 + dl * offset;
      const advance = step * (hero ? 0.82 : 0.84);
      let film =
        phase +
        advance * (left - size * 0.5) +
        step * (y - size * 0.5) * (hero ? 0.66 : 0.75);
      for (
        let x = left, idx = y * size + x;
        x < right;
        x++, idx++, z += dz, u += du, v += dv, l += dl, film += advance
      ) {
        if (z <= depth[idx]) continue;
        depth[idx] = z;
        if (hero) {
          const o = ((v | 0) * N + (u | 0)) << 3;
          const code = optical[(o >> 1) + 3];
          const p = (((film + code) | 0) & 4095) * 3;
          const r =
            response[((environment[o] * tint[p] + environment[o + 3]) * l) | 0];
          const g =
            response[
              ((environment[o + 1] * tint[p + 1] + environment[o + 4]) * l) | 0
            ];
          const b =
            response[
              ((environment[o + 2] * tint[p + 2] + environment[o + 5]) * l) | 0
            ];
          const a = code >>> 12;
          if (a !== 15) contour[edges++] = idx;
          pixels[idx] = ((a * 17) << 24) | (b << 16) | (g << 8) | r;
          continue;
        }
        const o =
          u >= 0 && u < N && v >= 0 && v < N ? ((v | 0) * N + (u | 0)) * 3 : 0;
        const p = (((film + environment[o + 2]) | 0) & 4095) * 3;
        const base = environment[o] * (0.27 + 0.78 * l),
          glare = environment[o + 1] * (0.6 + 0.45 * l) * 255;
        const r = Math.min(255, 4 + base * tint[p] + 0.95 * glare);
        const g = Math.min(255, 5 + base * tint[p + 1] + 0.985 * glare);
        const b = Math.min(255, 11 + base * tint[p + 2] + glare);
        pixels[idx] = (255 << 24) | (b << 16) | (g << 8) | r;
      }
    }
  }
  self.onmessage = ({ data }) => {
    const { width, form, x, y, z, time, hue, buffer } = data;
    if (size !== width) {
      size = width;
      depth = new Float32Array(size * size);
    }
    edges = 0;
    depth.fill(-9);
    rgba =
      buffer?.byteLength === size * size * 4
        ? new Uint8ClampedArray(buffer)
        : new Uint8ClampedArray(size * size * 4);
    pixels = new Uint32Array(rgba.buffer);
    pixels.fill(0);
    coat(hue);
    phase =
      ((hero
        ? 0.26 * Math.sin(time * 0.81) + 0.11 * Math.sin(time * 1.22)
        : 0.16 * Math.sin(0.53 * time)) *
        4096) /
      tau;
    step = ((8.04 / size) * 4096) / tau;
    if (hero && data.field?.age < 1.65)
      phase += 1610 * Math.sin((Math.PI * data.field.age) / 1.65);
    build(form, x, y, z, data.local, data.field);
    lit = true;
    for (let i = 0; i < rings; i++)
      for (let j = 0; j < sides; j++) {
        const a = (i * sides + j) * stride,
          b = (((i + 1) % rings) * sides + j) * stride;
        const add = (j === sides - 1 ? 1 - sides : 1) * stride;
        triangle(a, b, a + add);
        triangle(b, b + add, a + add);
      }
    // Only the outer silhouette should reveal the page. Inner folds are opaque.
    for (let i = 0; i < edges; i++) {
      const k = contour[i];
      if (
        pixels[k - size] &&
        pixels[k + size] &&
        pixels[k - 1] &&
        pixels[k + 1]
      )
        pixels[k] |= 0xff000000;
    }
    self.postMessage({ width, buffer: rgba.buffer }, [rgba.buffer]);
  };
})();
