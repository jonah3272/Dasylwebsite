import { test } from "node:test";
import assert from "node:assert/strict";
import { FrameBudget, TurnClock } from "../app/FrameBudget";
import { glassMesh } from "../app/glassMesh";
import { Spin } from "../app/Spin";

test("display size is stable across isolated stalls, then adjusts with sustained load", () => {
  for (const gpu of [true, false]) {
    const budget = new FrameBudget();
    budget.setSize(400, 2, gpu);
    const first = budget.size;
    const tick = (ms: number, times: number) => {
      for (let i = 0; i < times; i++) {
        budget.setSize(400, 2, gpu);
        budget.sample(ms, gpu);
      }
    };
    tick(280, 8);
    tick(42, 1);
    tick(16.67, 11);
    assert.equal(budget.size, first);
    tick(32, 48);
    assert.equal(budget.size, 800);
    tick(10, 60);
    assert.equal(budget.size, 800);
    tick(10, 600);
    assert.equal(budget.size, 1400);
    budget.setSize(1000, 3, gpu);
    assert.equal(budget.size, gpu ? 2160 : 1440);
  }
});
test("idle turn is refresh independent and cannot leap on a stalled tab", () => {
  for (const hz of [30, 60, 90, 120, 144]) {
    const clock = new TurnClock();
    let time = 0;
    for (let i = 0; i < hz; i++) time += clock.advance(1 / hz);
    assert.ok(Math.abs(time - 1) < 1e-7);
    assert.ok(clock.advance(0.35) < 0.044);
    assert.equal(clock.advance(0), 0);
    assert.ok(Math.abs(clock.advance(1 / hz) - 1 / hz) < 1e-9);
  }
});
test("the attraction eases at the same speed on phones and high-refresh displays", () => {
  for (const hz of [30, 60, 120]) {
    const spin = new Spin();
    spin.pointerX = 0.5;
    spin.pointerY = -0.3;
    for (let i = 0; i < hz / 10; i++) spin.follow(1 / hz);
    assert.ok(Math.abs(spin.smoothX - 0.5 * (1 - Math.exp(-3.4))) < 1e-6);
    assert.ok(Math.abs(spin.smoothY + 0.3 * (1 - Math.exp(-3.4))) < 1e-6);
    assert.equal(spin.pointerX, 0.5);
  }
});
test("the chrome mesh keeps its closed seams, swept profile and unit normals", () => {
  const rows = 360,
    cols = 96;
  const buffer = glassMesh(rows, cols);
  assert.equal(buffer.length, 7 * (rows + 1) * (cols + 1));
  const ring = (cols + 1) * 7;
  assert.deepEqual(buffer.slice(0, ring), buffer.slice(rows * ring));
  for (let i = 0; i <= rows; i++) {
    const base = i * ring;
    assert.deepEqual(
      buffer.slice(base, base + 7),
      buffer.slice(base + ring - 7, base + ring),
    );
    const t = (i * Math.PI * 2) / rows;
    const r = 2.04 + 0.82 * Math.cos(5 * t),
      s = Math.sin(5 * t);
    for (let j = 0; j <= cols; j++) {
      const k = base + j * 7;
      const [x, y, z, nx, ny, nz, ao] = buffer.subarray(k, k + 7);
      assert.ok(Math.abs(Math.hypot(nx, ny, nz) - 1) < 1e-6);
      assert.ok(
        Math.abs(x - 0.6 * nx - (r * Math.cos(t) + 0.108 * Math.sin(t) * s)) <
          1e-6,
      );
      assert.ok(
        Math.abs(y - 0.6 * ny - (r * Math.sin(t) - 0.108 * Math.cos(t) * s)) <
          1e-6,
      );
      assert.ok(Math.abs(z - 0.6 * nz - 0.79 * s) < 1e-6);
      assert.ok(ao > 0 && ao <= 1);
    }
  }
});
