import type { Spin } from "./Spin";

// The same cut through the stems of both Ds and the terminals of the S.
// All three outlines are drawn in a 252 × 108 type space.
export const D =
  "M0 4H34C65 4 82 22 82 54S65 104 34 104H0L18 80H33C48 80 53 69 53 54S48 28 33 28H27V63L0 99Z";
export const S =
  "M246 33H219C218 27 214 24 205 24C198 24 194 27 194 31C194 36 203 38 216 41C237 46 248 54 248 72C248 95 231 106 205 106C177 106 161 93 161 72H189C190 81 197 84 206 84C214 84 220 81 220 76C220 70 213 69 195 64C175 59 166 51 166 34C166 14 181 2 206 2C232 2 245 14 246 33Z";
function Glyphs() {
  return (
    <g transform="translate(14 0) skewX(-7) scale(.94 1)">
      <path d={D} />
      <path d={D} transform="translate(85)" />
      <path d={S} transform="translate(3.5)" />
    </g>
  );
}
export function Mark() {
  return (
    <svg viewBox="0 0 252 108" fill="currentColor" aria-hidden="true">
      <Glyphs />
    </svg>
  );
}

const editions = [
  ["#140e20", "#5e32cd", "#cee7ff", "#a48aff", "#191127"],
  ["#502100", "#ff5220", "#fff36c", "#ff957f", "#810329"],
  ["#032531", "#009bb0", "#a2ffd1", "#16e5c6", "#050e30"],
  ["#110953", "#f057c4", "#ffded2", "#bdb9fa", "#2c118a"],
];
const layers = 32;
export function Monogram() {
  return (
    <div className="monogram">
      <svg viewBox="-54 -126 360 360" fill="currentColor">
        <defs>
          <g id="dds">
            <Glyphs />
          </g>
          {editions.map((palette, index) => (
            <linearGradient
              key={index}
              id={"edition-" + index}
              gradientTransform="rotate(24 .5 .5)"
            >
              {palette.map((color, j) => (
                <stop key={j} offset={j / 4} stopColor={color} />
              ))}
            </linearGradient>
          ))}
          <linearGradient id="obsidian" x2=".34" y2="1">
            <stop stopColor="#161720" />
            <stop offset=".47" stopColor="#30323b" />
            <stop offset=".58" stopColor="#141319" />
            <stop offset="1" stopColor="#08070a" />
          </linearGradient>
        </defs>
        <g>
          {Array.from({ length: layers }, (_, i) => (
            <use
              key={i}
              href="#dds"
              data-slice=""
              fill={i === layers - 1 ? "url(#obsidian)" : "url(#edition-0)"}
              stroke={i % 4 === 0 ? "#fffc" : "#0003"}
              strokeWidth=".55"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

// Project a stack of die-cut sheets. An impulse runs through them in depth,
// with a small phase difference so the stack fans out then locks together.
export function letterpress(host: HTMLElement) {
  const body = host.querySelector<HTMLElement>(".monogram")!;
  const parts = Array.from(
    body.querySelectorAll<SVGUseElement>("[data-slice]"),
  );
  // Reuse native matrices. Each sheet rotates about the centre of the mark
  // without parsing 128 SVG transform functions on every frame.
  const svg = body.querySelector("svg")!;
  const matrix = svg.createSVGMatrix();
  const transforms = parts.map((part) =>
    part.transform.baseVal.initialize(svg.createSVGTransform()),
  );
  let edition = 0,
    last = 0,
    open = 0;
  return (spin: Spin, time: number, dt: number, calm: boolean) => {
    const hit = spin.impacts[0];
    if (hit && hit.seed !== last) {
      last = hit.seed;
      edition = (edition + 1) % editions.length;
      parts.forEach((use, i) =>
        use.setAttribute(
          "fill",
          i === layers - 1 && edition === 0
            ? "url(#obsidian)"
            : "url(#edition-" + edition + ")",
        ),
      );
    }
    const hand = spin.proximity,
      px = spin.smoothX * hand,
      py = spin.smoothY * hand;
    open += ((spin.held ? 1 : 0) - open) * (1 - Math.exp(-dt * 9));
    const roll = calm ? 0 : -9 + Math.sin(time * 0.85) * 5 + px * 12;
    const width = 13 * Math.cos(time * 1.08) + px * 42;
    const height = 25 + Math.sin(time * 1.31) * 9 + py * 25;
    body.style.transform =
      "perspective(950px) " +
      (spin.moving ? spin.css() : "") +
      "rotateX(" +
      (-py * 30 + 8 * Math.cos(time)) +
      "deg) rotateY(" +
      (px * 44 + 11 * Math.sin(time * 0.89)) +
      "deg) rotateZ(" +
      roll +
      "deg)";
    for (let i = 0; i < layers; i++) {
      const z = 1 - i / (layers - 1),
        age = (hit?.age ?? 4) - z * 0.22;
      const strike =
        age < 0 || age > 1.7
          ? 0
          : Math.sin(age * 6.8) * Math.exp(-age * 2.85) * 1.77;
      const fan = calm ? 0 : open * 0.85 + strike;
      const az =
        fan * (z - 0.17) * 29 + (calm ? 0 : Math.sin(time * 1.5) * z * 4);
      const x = (z - 0.5) * width + Math.sin(z * 5 + time) * fan * 11;
      const y = (z - 0.5) * (height + fan * 84);
      const scale = 1 - 0.036 * z + fan * (0.07 - z * 0.17);
      const radians = (az * Math.PI) / 180;
      const c = scale * Math.cos(radians),
        s = scale * Math.sin(radians);
      matrix.a = matrix.d = c;
      matrix.b = s;
      matrix.c = -s;
      matrix.e = x + 126 * (1 - c) + 54 * s;
      matrix.f = y + 54 * (1 - c) - 126 * s;
      transforms[i].setMatrix(matrix);
    }
  };
}
