// Give a high-density screen its native pixels first. Spend extra samples on
// antialiasing when there is headroom. Don't oscillate after a single slow draw.
export class FrameBudget {
  private level = 1;
  private samples = 0;
  private late = 0;
  private quick = 0;
  private healthy = 0;
  private cooldown = 0;
  private ceiling = 1;
  private floor = 1;
  private width = 1;

  setSize(css: number, ratio: number, gpu: boolean) {
    const high = gpu ? 2160 : 1440;
    const floor = Math.min(
      high,
      Math.round(css * Math.min(2.2, Math.max(1.28, ratio))),
    );
    const ceiling = Math.min(
      high,
      Math.round(css * Math.min(4.5, Math.max(2.25, ratio * 1.75))),
    );
    if (this.ceiling === ceiling && this.floor === floor) return;
    this.ceiling = ceiling;
    this.floor = floor;
    this.level = gpu ? 1 : 0.48;
    this.cooldown = this.healthy = this.samples = this.late = this.quick = 0;
    this.resize();
  }
  private resize() {
    this.width = Math.round(
      this.floor + this.level * (this.ceiling - this.floor),
    );
  }
  get size() {
    return this.width;
  }
  sample(ms: number, gpu: boolean) {
    if (ms <= 0 || ms > 240) return;
    this.late += Number(ms > (gpu ? 21 : 18));
    this.quick += Number(ms < (gpu ? 17.8 : 12.5));
    if (++this.samples < 12) return;
    if (this.late >= 4) {
      this.level = Math.max(0, this.level - 0.34);
      this.healthy = 0;
      // Back off between upgrades if the next size proved too expensive.
      this.cooldown = 12;
    } else if (this.cooldown > 0) {
      this.cooldown--;
    } else if (this.quick >= 11) {
      if (++this.healthy === 6) {
        this.level = Math.min(1, this.level + 0.17);
        this.healthy = 0;
      }
    } else this.healthy = 0;
    this.resize();
    this.late = this.quick = this.samples = 0;
  }
}

// Keep real time for input and physics. Only soften the idle turn when the
// browser misses a refresh, so a long frame can't fling the model forward.
export class TurnClock {
  private step = 0;
  advance(dt: number) {
    if (!(dt > 0)) {
      this.step = 0;
      return 0;
    }
    const bounded = Math.min(0.043, dt);
    if (!this.step) this.step = bounded;
    else this.step += (bounded - this.step) * (1 - Math.exp(-dt * 11));
    return Math.min(bounded, this.step * 1.35) * 0.34 + this.step * 0.66;
  }
}
