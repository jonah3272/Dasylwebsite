// Rotate in the viewer's coordinate system, even after the flower turns over.
// The live and software renderers share the same XYZ pose, in radians.
type Rotation = [number, number, number, number];
const identity: Rotation = [0, 0, 0, 1];
const decay = 3.45;
const length = Math.hypot;
const clamp = (n: number) => Math.min(1, Math.max(-1, n));

function compose([a, b, c, d]: Rotation, [x, y, z, w]: Rotation): Rotation {
  return [
    d * x + a * w + b * z - c * y,
    d * y + b * w + c * x - a * z,
    d * z + c * w + a * y - b * x,
    d * w - a * x - b * y - c * z,
  ];
}

function turn(q: Rotation, x: number, y: number, z: number): Rotation {
  const angle = length(x, y, z);
  if (angle < 1e-8) return q;
  const s = Math.sin(angle / 2) / angle;
  return compose([x * s, y * s, z * s, Math.cos(angle / 2)], q);
}

export function pose(q: Rotation, pitch: number, yaw: number, roll: number) {
  const base = turn(turn(turn(identity, pitch, 0, 0), 0, -yaw, 0), 0, 0, roll);
  const [x, y, z, w] = compose(q, base);
  return [
    Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)),
    -Math.asin(clamp(2 * (w * y - z * x))),
    Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)),
  ];
}

export function gesture(dx: number, dy: number, ms: number) {
  if (length(dx, dy) < 5) return "pending";
  return ms < 155 && Math.abs(dy) > Math.abs(dx) * 1.65 ? "scroll" : "turn";
}

// User-set blossom size outlives the release and the idle rotation.
// Motion is relative to the grip diameter, so a short phone drag still blooms.
export function blossomSize(size: number, horizontal: number) {
  return Math.min(2.42, Math.max(0.21, size + horizontal * 3.85));
}

// Positions are in projected model units, frozen at contact so the wavefront
// doesn't chase the cursor. At most three wavefronts can overlap.
export type Impact = { x: number; y: number; age: number; seed: number };
export class Spin {
  impacts: Impact[] = [];
  private serial = 0;
  strike(x: number, y: number) {
    this.pulse = 1;
    this.impacts.unshift({ x, y, age: 0, seed: ++this.serial });
    if (this.impacts.length > 3) this.impacts.pop();
  }
  clearWaves() {
    this.impacts.length = 0;
    this.pulse = 0;
  }
  bloom = 1;
  targetBloom = 1;
  pointerX = 0;
  pointerY = 0;
  smoothX = 0;
  smoothY = 0;
  hover = false;
  proximity = 0;
  pulse = 0;
  grow(dx: number) {
    this.targetBloom = blossomSize(this.targetBloom, dx);
  }
  follow(dt: number) {
    // Ease the attraction field between pointer samples. The impact and
    // drag anchors still use the exact contact point.
    const response = 1 - Math.exp(-dt * 34);
    this.smoothX += (this.pointerX - this.smoothX) * response;
    this.smoothY += (this.pointerY - this.smoothY) * response;
    this.bloom += (this.targetBloom - this.bloom) * (1 - Math.exp(-dt * 15));
    this.proximity +=
      ((this.hover ? 1 : 0) - this.proximity) * (1 - Math.exp(-dt * 12));
    this.pulse *= Math.exp(-dt * 3.1);
    for (const wave of this.impacts) wave.age += dt;
    while (
      this.impacts.length &&
      this.impacts[this.impacts.length - 1].age > 2.35
    )
      this.impacts.pop();
  }
  rotation = identity;
  held = false;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private age = 0;
  private aimX = 0;
  private aimY = 0;
  offsetX = 0;
  offsetY = 0;
  get moving() {
    return (
      this.held ||
      this.rotation !== identity ||
      this.offsetX !== 0 ||
      this.offsetY !== 0
    );
  }
  hold() {
    this.held = true;
    this.age = this.vx = this.vy = this.vz = 0;
    this.aimX = this.offsetX;
    this.aimY = this.offsetY;
  }
  drag(dx: number, dy: number, x: number, y: number, ms: number) {
    // Distances are fractions of the diameter. Off-centre grabs also twist.
    const a = dy * 4.6,
      b = dx * 4.6,
      c = 3.25 * (y * dx - x * dy);
    this.rotation = turn(this.rotation, a, b, c);
    const dt = Math.max(0.008, ms / 1000);
    const gain = 1 - Math.exp(-dt * 38);
    const rate = Math.min(1 / dt, 10 / Math.max(0.0001, length(a, b, c)));
    this.vx += (a * rate - this.vx) * gain;
    this.vy += (b * rate - this.vy) * gain;
    this.vz += (c * rate - this.vz) * gain;
    this.aimX = clamp(this.aimX * 10 + dx * 3.5) / 10;
    this.aimY = clamp(this.aimY * 10 + dy * 3.5) / 10;
  }
  release(idle: number) {
    const k = Math.exp(-Math.max(0, idle - 32) / 43);
    this.vx *= k;
    this.vy *= k;
    this.vz *= k;
    this.held = false;
    this.aimX = this.aimY = this.age = 0;
  }
  flick(horizontal: number, vertical: number) {
    if (this.held) return;
    this.vx = vertical * 7;
    this.vy = horizontal * 7;
    this.vz = horizontal * -2.2;
    this.rotation = turn(
      this.rotation,
      this.vx * 0.012,
      this.vy * 0.012,
      this.vz * 0.012,
    );
    this.age = 0;
  }
  reset() {
    this.targetBloom = 1;
    this.clearWaves();
    this.release(Infinity);
    this.age = 1;
  }
  step(dt: number, quiet: boolean) {
    if (!this.moving) return;
    const k = 1 - Math.exp(-dt * (this.held ? 24 : 11));
    this.offsetX += (this.aimX - this.offsetX) * k;
    this.offsetY += (this.aimY - this.offsetY) * k;
    if (this.held) return;
    this.age += dt;
    const drag = quiet ? 10 : decay;
    const travel =
      (Math.exp(-drag * (this.age - dt)) - Math.exp(-drag * this.age)) / drag;
    const next = turn(
      this.rotation,
      this.vx * travel,
      this.vy * travel,
      this.vz * travel,
    );
    // Ease back to the ongoing studio pose. Keep the shortest arc home.
    const amount = Math.max(0, this.age - (quiet ? 0.22 : 0.76));
    if (!amount) {
      this.rotation = next;
      return;
    }
    const [a, b, c, w] = next;
    const angle = Math.acos(Math.min(1, Math.abs(w)));
    if (angle < 0.0005 || amount > 2.6) {
      this.rotation = identity;
      this.offsetX = this.offsetY = 0;
      return;
    }
    const remaining = angle * Math.exp(-dt * Math.min(7, amount * 7));
    const ratio = ((w < 0 ? -1 : 1) * Math.sin(remaining)) / Math.sin(angle);
    this.rotation = [a * ratio, b * ratio, c * ratio, Math.cos(remaining)];
  }
  // Match the canvas coordinate system in the last-resort image renderer.
  css() {
    const [x, y, z, w] = this.rotation;
    return (
      "rotate3d(" +
      [-x, y, -z].join(",") +
      "," +
      2 * Math.acos(clamp(w)) +
      "rad) "
    );
  }
}
