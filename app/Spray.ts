import type { Impact } from "./Spin";

// Detached objects can leave the silhouette and fall past the base. Keep this
// layer on the display clock independently of the higher-cost surface worker.
const { sin, cos, abs, min, max, sqrt, exp } = Math;
const saturate = (x: number) => min(1, max(0, x));
const palettes = [
  ["#fff8ce", "#ffb51a", "#ed6403"],
  ["#ffd5ca", "#ff4862", "#b40949"],
  ["#fff", "#fffdf2", "#f8c042"],
  ["#fbf0ff", "#cc99ff", "#6944da"],
];
const tau = 2 * Math.PI;
function sprite(k: number) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 96;
  const c = tile.getContext("2d")!;
  c.translate(48, 48);
  if (k < 0) {
    // Two opposing highlights and reflected light concentrated at the rim.
    const g = c.createRadialGradient(-10, -14, 1, 0, 0, 46);
    g.addColorStop(0, "#f1ffffc9");
    g.addColorStop(0.28, "#65ecffef");
    g.addColorStop(0.6, "#0ac2f3ea");
    g.addColorStop(0.84, "#11a6ecf5");
    g.addColorStop(0.93, "#067bcf");
    g.addColorStop(1, "#8ff9ff");
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 46, 0, tau);
    c.fill();
    c.strokeStyle = "#fff";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, 43, 2.98, 5.41);
    c.stroke();
    c.fillStyle = "white";
    c.beginPath();
    c.ellipse(-15, -24, 15, 7, -0.68, 0, tau);
    c.fill();
    c.beginPath();
    c.arc(-29, -6, 4, 0, tau);
    c.fill();
    const light = c.createLinearGradient(0, -10, 0, 35);
    light.addColorStop(0, "#39fcff00");
    light.addColorStop(1, "#edffff");
    c.fillStyle = light;
    c.beginPath();
    c.ellipse(10, 22, 26, 13, -0.43, 0, tau);
    c.fill();
  } else {
    const hues = palettes[k],
      g = c.createLinearGradient(-21, -27, 14, 42);
    g.addColorStop(0, hues[0]);
    g.addColorStop(0.43, hues[1]);
    g.addColorStop(1, hues[2]);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 45);
    c.bezierCurveTo(-15, 22, -48, -31, -8, -44);
    c.bezierCurveTo(9, -40, 34, -46, 31, -14);
    c.quadraticCurveTo(29, 19, 0, 45);
    c.fill();
    c.strokeStyle = "#ffffff68";
    c.lineWidth = 1.8;
    for (let j = -2; j <= 2; j++) {
      c.beginPath();
      c.moveTo(0, 39);
      c.quadraticCurveTo(j * 5, 17, j * 10, -30 + abs(j) * 8);
      c.stroke();
    }
  }
  return tile;
}

// A fixed set of trajectories prevents accidental random flicker and limits
// work during rapid taps. Position is evaluated analytically at any frame rate.
const rays = Array.from({ length: 56 }, (_, i) => {
  const angle = 2.39996323 * i,
    r = sin(i * 17.3 + 2.34) * 0.5 + 0.5;
  return { angle, r, depth: cos(4.54 * i), size: 0.026 + 0.116 * r ** 2 };
});
export function sprayLayer(canvas: HTMLCanvasElement) {
  let ctx: CanvasRenderingContext2D | null = null;
  let dirty = false;
  let drop: HTMLCanvasElement | undefined;
  const petals: HTMLCanvasElement[] = [];
  return {
    paint(id: number, waves: Impact[], size: number, quiet: boolean) {
      if (!waves.length || (id !== 1 && id !== 2)) {
        if (dirty && ctx) {
          ctx.resetTransform();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          dirty = false;
        }
        return;
      }
      ctx ??= canvas.getContext("2d");
      if (!ctx) return;
      const c = ctx;
      const width = min(1520, Math.round(size * 1.4));
      if (width !== canvas.width) canvas.width = canvas.height = width;
      c.resetTransform();
      c.clearRect(0, 0, width, width);
      dirty = true;
      const unit = width / (1.4 * 8.04);
      c.translate(width * 0.5, width * 0.5);
      c.scale(unit, unit);
      for (const { x, y, age, seed } of waves) {
        const water = id === 2;
        for (let i = 0; i < (water ? 56 : 35); i++) {
          const { angle, r, depth, size: radius } = rays[i];
          const t = age - 0.056 * (1 + depth);
          if (t < 0) continue;
          const a = angle + seed * 2.31;
          const k = quiet ? 0.54 : 1;
          if (water) {
            // A slanted crown of spray. Large drops rise more slowly than mist.
            const vx = cos(a) * (3.3 + 2.75 * depth) * k - 0.56 * x;
            const vy = (sin(a) * (4.4 - r) - 3.32) * k;
            const floor = 3.58 + 0.17 * depth;
            const gravity = 16;
            const landing =
              (sqrt(vy * vy + 2 * gravity * max(0.06, floor - y)) - vy) /
              gravity;
            const u = min(t, landing);
            const px = x + (vx * (1 - exp(-0.86 * u))) / 0.86;
            const py = y + vy * u + 0.5 * gravity * u * u;
            const clip = saturate((5.35 - max(abs(px), abs(py))) * 1.8);
            if (!clip) continue;
            const after = t - landing;
            if (after >= 0) {
              if (r < 0.72 || after > 0.46) continue;
              c.globalAlpha = clip * 0.66 * (1 - after / 0.46);
              c.strokeStyle = "#1188b7";
              c.lineWidth = 0.014;
              c.beginPath();
              c.ellipse(px, floor, 0.1 + after, 0.025 + 0.2 * after, 0, 0, tau);
              c.stroke();
              c.strokeStyle = "#fff";
              c.lineWidth = 0.007;
              c.stroke();
              if (after < 0.24) {
                const h = 0.049 * (1 - after / 0.24);
                c.drawImage(
                  (drop ??= sprite(-1)),
                  px + after * vx * 0.23 - h,
                  floor - h - after * (0.24 - after) * 10,
                  h * 2,
                  h * 2,
                );
              }
              continue;
            }
            const sy = vy + gravity * t;
            const len = 1 + min(1.25, 0.012 * (sy * sy + vx * vx));
            const w = radius / sqrt(len);
            c.globalAlpha = clip * saturate(t * 22);
            c.save();
            c.translate(px, py);
            c.rotate(Math.atan2(-vx * exp(-0.86 * t), sy));
            c.drawImage(
              (drop ??= sprite(-1)),
              -w,
              -radius * len,
              2 * w,
              2 * radius * len,
            );
            c.restore();
          } else {
            // Loose petals flutter around their long axis. The smaller grains
            // stay aloft longer and catch the light at different phases.
            const pollen = i > 12;
            const life = 1.38 + 0.76 * r;
            if (t > life) continue;
            const spread = (1 - exp(-3.15 * t)) * k;
            const px =
              x +
              spread * (cos(a) * (1.74 + depth) + 0.28 * sin(6 * t + a)) +
              (1.15 - 0.22 * x) * t;
            const py =
              y +
              (sin(a) * (1.2 + r) - 1.46) * spread +
              (pollen ? 0.26 : 0.92) * t * t;
            const fade =
              saturate(1.5 * (5.3 - max(abs(px), abs(py)))) *
              saturate(t * 9) *
              saturate(1.7 * (life - t));
            if (!fade) continue;
            c.globalAlpha = fade;
            if (pollen) {
              c.beginPath();
              c.arc(px, py, 0.014 + r * 0.026, 0, tau);
              c.fillStyle = i % 2 ? "#ffb323" : "#fffacc";
              c.fill();
            } else {
              const w = (0.13 + 0.08 * r) * (0.17 + 0.83 * abs(sin(t * 6 + a)));
              const h = 0.108 + 0.135 * r;
              c.save();
              c.translate(px, py);
              c.rotate(a + t * (2.2 + depth * 3.6));
              const variety = (i + seed) % 4;
              c.drawImage(
                (petals[variety] ??= sprite(variety)),
                -w,
                -h,
                2 * w,
                2 * h,
              );
              c.restore();
            }
          }
        }
      }
      c.globalAlpha = 1;
    },
  };
}
