// The flower is rigid. Bake its tube, unit normals and self-shadow once in
// object space. The shader only has to turn the model and deform it on touch.
const tau = Math.PI * 2;
export function spine(t: number) {
  const r = 2.04 + 0.82 * Math.cos(5 * t);
  const s = Math.sin(5 * t),
    x = Math.cos(t),
    y = Math.sin(t);
  return [r * x + 0.108 * y * s, r * y - 0.108 * x * s, 0.79 * s];
}
const probes = Array.from({ length: 16 }, (_, i) => spine((i * tau) / 16));

export function glassMesh(rings: number, sides: number) {
  const data = new Float32Array((rings + 1) * (sides + 1) * 7);
  const circle = Array.from({ length: sides }, (_, i) => [
    Math.cos((i * tau) / sides),
    Math.sin((i * tau) / sides),
  ]);
  let cursor = 0;
  for (let i = 0; i <= rings; i++) {
    const t = (tau * (i % rings)) / rings;
    const center = spine(t),
      a = spine(t - 0.001),
      b = spine(t + 0.001);
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2];
    const xy = Math.sqrt(dx * dx + dy * dy),
      length = Math.sqrt(xy * xy + dz * dz);
    // u = normalized cross(tangent, Z), v = cross(u,tangent).
    const ux = dy / xy,
      uy = -dx / xy;
    const vx = (uy * dz) / length,
      vy = (-ux * dz) / length,
      vz = xy / length;
    for (let j = 0; j <= sides; j++) {
      const [c, s] = circle[j % sides];
      const nx = c * ux + s * vx,
        ny = c * uy + s * vy,
        nz = s * vz;
      const px = center[0] + 0.6 * nx,
        py = center[1] + 0.6 * ny,
        pz = center[2] + 0.6 * nz;
      let shade = 0;
      for (const probe of probes) {
        const x = probe[0] - px,
          y = probe[1] - py,
          z = probe[2] - pz;
        const dot = x * nx + y * ny + z * nz;
        if (dot <= 0) continue;
        const d = Math.max(0.0001, x * x + y * y + z * z);
        shade += dot / (Math.sqrt(d) * (d + 0.19));
      }
      data[cursor++] = px;
      data[cursor++] = py;
      data[cursor++] = pz;
      data[cursor++] = nx;
      data[cursor++] = ny;
      data[cursor++] = nz;
      data[cursor++] = 1 / (1 + 0.96 * shade);
    }
  }
  return data;
}
