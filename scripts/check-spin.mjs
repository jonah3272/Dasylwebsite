// node --experimental-strip-types scripts/check-spin.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { Spin, gesture, pose } from "../app/Spin.ts";

test("flick scroll, deliberate rotations and tap slop", () => {
  assert.equal(gesture(2, 3, 50), "pending");
  assert.equal(gesture(-5, -28, 40), "scroll");
  assert.equal(gesture(27, 9, 40), "turn");
  assert.equal(gesture(0, 28, 210), "turn");
});
test("turns follow the hand irrespective of the current roll", () => {
  for (const roll of [0, 0.4, 1.9, Math.PI, 7.6]) {
    const spin = new Spin();
    spin.hold();
    spin.drag(0.1, 0, 0, 0, 16);
    const [a, b, c] = pose(spin.rotation, 0, 0, roll);
    // Screen-space x and y of an initially front-facing point.
    const x =
      -Math.cos(a) * Math.sin(b) * Math.cos(c) + Math.sin(a) * Math.sin(c);
    const y =
      -Math.cos(a) * Math.sin(b) * Math.sin(c) - Math.sin(a) * Math.cos(c);
    assert.ok(Math.abs(x - Math.sin(0.46)) < 1e-8);
    assert.ok(Math.abs(y) < 1e-8);
  }
});
test("flicks have frame-rate independent momentum, then restore the idle animation", () => {
  let baseline;
  for (const rate of [30, 60, 90, 120]) {
    const spin = new Spin();
    spin.flick(1, 0.2);
    for (let i = 0; i < rate / 2; i++) spin.step(1 / rate, false);
    assert.ok(spin.moving);
    if (baseline)
      spin.rotation.forEach((x, i) =>
        assert.ok(Math.abs(x - baseline[i]) < 1e-6),
      );
    baseline = spin.rotation;
    for (let i = 0; i < rate * 4; i++) spin.step(1 / rate, false);
    assert.ok(!spin.moving);
    assert.deepEqual(spin.rotation, [0, 0, 0, 1]);
  }
});
test("re-grabbing stops inertia and arbitrary drags don't corrupt the pose", () => {
  const spin = new Spin();
  for (let i = 1; i <= 2500; i++) {
    spin.hold();
    spin.drag(0.15 * Math.sin(i), 0.2 * Math.cos(i), 0.12, -0.2, 14);
    spin.release(2);
    spin.step(0.016, false);
    spin.hold();
    const q = spin.rotation;
    spin.step(0.1, false);
    assert.equal(q, spin.rotation);
    assert.ok(Math.abs(Math.hypot(...q) - 1) < 1e-8);
    assert.ok(pose(q, 1, -0.2, 99).every(Number.isFinite));
  }
  spin.reset();
  for (let i = 0; i < 200; i++) spin.step(0.016, true);
  assert.ok(!spin.moving);
});

test("garden drags open and close the flowers, including reversals at both limits", () => {
  const s = new Spin();
  s.grow(0.25);
  s.follow(0.12);
  assert.ok(s.bloom > 1.6);
  s.grow(4);
  assert.equal(s.targetBloom, 2.42);
  s.grow(-0.12);
  assert.ok(s.targetBloom < 2);
  s.grow(-4);
  s.follow(1);
  assert.ok(s.bloom >= 0.21 && s.bloom < 0.22);
  s.reset();
  s.follow(1);
  assert.ok(Math.abs(s.bloom - 1) < 0.001);
});

test("successive taps retain their own coordinates and expire independently", () => {
  const spin = new Spin();
  spin.strike(1, -2);
  spin.follow(0.13);
  spin.pointerX = -3;
  spin.strike(0, 0);
  assert.deepEqual(
    spin.impacts.map((w) => [w.age, w.x, w.y]),
    [
      [0, 0, 0],
      [0.13, 1, -2],
    ],
  );
  spin.follow(2.3);
  assert.equal(spin.impacts.length, 1);
  for (let i = 0; i < 15; i++) spin.strike(i, -i);
  assert.equal(spin.impacts.length, 3);
  assert.equal(spin.impacts[0].x, 14);
  spin.reset();
  assert.equal(spin.impacts.length, 0);
  assert.equal(spin.pulse, 0);
});
