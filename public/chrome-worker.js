(() => {
  /* Software rendering for browsers that disable WebGL. Draw the same swept
   tube as glass.ts, with a depth buffer and per-pixel studio reflections.
   This worker owns its own pixels. The UI never waits for it to finish. */
  const tau = 2 * Math.PI;
  const rings = 300,
    sides = 48;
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
  const N = 768,
    L = (N - 4) / 2,
    M = N / 2;
  const environment = new Float32Array(N * N * 3);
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
  studioLights();
  let palette = "";
  function coat(hue) {
    if (palette === hue.join()) return;
    palette = hue.join();
    for (let i = 0; i < 4096; i++) {
      const h = (tau * i) / 4096;
      const r = 0.52 + 0.48 * Math.cos(h + hue[0]);
      const g = 0.52 + 0.48 * Math.cos(h + hue[1]) + 0.22 * r;
      const b = 0.52 + 0.48 * Math.cos(h + hue[2]) + 0.11 * g;
      tint[i * 3] = 255 * (0.725 * r + 0.275 * 0.91);
      tint[i * 3 + 1] = 255 * (0.725 * g + 0.275 * 0.96);
      tint[i * 3 + 2] = 255 * (0.725 * b + 0.275);
    }
  }
  function build(form, ax, ay, az, local = 0) {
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
      const a0 = w0 * (s + 2 * Math.sin(2 * t)) + w1 * r * c + w2 * 2.85 * c;
      const b0 =
        w0 * (c - 2 * Math.cos(2 * t)) +
        w1 * r * s +
        w2 * 1.69 * Math.sin(2 * t);
      const a = a0 * cl - b0 * sl,
        b = a0 * sl + b0 * cl;
      const h =
        -w0 * 1.04 * Math.sin(3 * t) +
        w1 * 0.62 * Math.sin(5 * t) +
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
        const project = L / Math.sqrt(Math.max(0.7, 1 + nz));
        mesh[a + 3] = M + project * nx;
        mesh[a + 4] = M + project * ny;
        let occlusion = 0;
        for (let k = 0; k < path.length; k += 57) {
          const dx = path[k] - x,
            dy = path[k + 1] - y,
            dz = path[k + 2] - z;
          const dot = dx * nx + dy * ny + dz * nz;
          if (dot > 0) {
            const d = dx * dx + dy * dy + dz * dz;
            occlusion += dot / (Math.sqrt(d) * (d + 0.19));
          }
        }
        mesh[a + 5] = 1 / (1 + occlusion * 0.96);
        mesh[a + 6] = nz;
      }
    }
  }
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
      let film =
        phase + step * ((left - size * 0.5) * 0.84 + (y - size * 0.5) * 0.75);
      for (
        let x = left, idx = y * size + x;
        x < right;
        x++, idx++, z += dz, u += du, v += dv, l += dl, film += step * 0.84
      ) {
        if (z <= depth[idx]) continue;
        depth[idx] = z;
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
    depth.fill(-9);
    rgba =
      buffer?.byteLength === size * size * 4
        ? new Uint8ClampedArray(buffer)
        : new Uint8ClampedArray(size * size * 4);
    pixels = new Uint32Array(rgba.buffer);
    pixels.fill(0);
    coat(hue);
    phase = (0.16 * Math.sin(0.53 * time) * 4096) / tau;
    step = ((8.04 / size) * 4096) / tau;
    build(form, x, y, z, data.local);
    for (let i = 0; i < rings; i++)
      for (let j = 0; j < sides; j++) {
        const a = (i * sides + j) * stride,
          b = (((i + 1) % rings) * sides + j) * stride;
        const add = (j === sides - 1 ? 1 - sides : 1) * stride;
        triangle(a, b, a + add);
        triangle(b, b + add, a + add);
      }
    self.postMessage({ width, buffer: rgba.buffer }, [rgba.buffer]);
  };
})();
