// node --test scripts/check-materials.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { render } from "../public/flower.mjs";

const pose = { width: 667, x: 0.19, y: -0.18, z: 0.45, time: 1 };
const hash = (data) =>
  createHash("sha256").update(new Uint8Array(data)).digest("hex");
const materials = ["Meadow", "Water", "Particles"];

for (const [index, material] of materials.entries()) {
  test(
    material + " retains a silhouette and moves on its own and when turned",
    () => {
      const options = { ...pose, id: index + 1 };
      const buffer = render(options);
      const image = new Uint32Array(buffer);
      const initial = hash(buffer);
      assert.equal(image.length, pose.width ** 2);
      const solid = image.reduce((count, p) => count + Number(p >>> 24 > 0), 0);
      assert.ok(solid > image.length * 0.17 && solid < image.length * 0.55);
      for (const corner of [
        0,
        pose.width - 1,
        image.length - pose.width,
        image.length - 1,
      ])
        assert.equal(image[corner], 0);
      assert.equal(render({ ...options, buffer, time: 1.8 }), buffer);
      assert.notEqual(hash(buffer), initial);
      render({ ...options, buffer, y: 1.5, energy: 1 });
      assert.notEqual(hash(buffer), initial);
      assert.ok(image.some((p) => p !== 0));
      // Wipe the previous frame on reuse, including any halo at the edges.
      assert.equal(hash(render({ ...options, buffer })), initial);
      const resized = render({ ...options, buffer, width: 800 });
      assert.equal(resized.byteLength, 800 * 800 * 4);
    },
  );
}
test("Switching finishes preserves the pose and clears the previous material", () => {
  let buffer;
  const seen = [];
  for (const id of [1, 2, 3, 1]) {
    buffer = render({ ...pose, id, buffer });
    seen.push(hash(buffer));
  }
  assert.equal(new Set(seen).size, 3);
  assert.equal(seen[0], seen[3]);
});

test("the garden changes blossom area independently of the pose", () => {
  function petals(bloom) {
    const frame = new Uint32Array(render({ ...pose, id: 1, bloom }));
    return frame.reduce((count, p) => count + Number((p & 255) > 180), 0);
  }
  assert.ok(petals(2.2) > 3 * petals(0.46));
});
for (const id of [2, 3]) {
  test(
    materials[id - 1] + " responds to the pointer at a fixed orientation",
    () => {
      const frame = render({ ...pose, id });
      const first = hash(frame);
      const affected = hash(
        render({ ...pose, id, mx: 2, my: -0.8, proximity: 1, buffer: frame }),
      );
      assert.notEqual(first, affected);
      assert.notEqual(
        hash(
          render({ ...pose, id, mx: -2, my: 1, proximity: 1, buffer: frame }),
        ),
        affected,
      );
      assert.equal(hash(render({ ...pose, id, buffer: frame })), first);
    },
  );
}

const strike = (age, x = 1.86, y = -0.72) => [{ x, y, age, seed: 1 }];
test("a splash displaces water exactly at contact and the cavity closes", () => {
  const base = { width: 640, x: 0.34, y: -0.29, z: 0.32, time: 2.31, id: 2 };
  const count = (impacts) => {
    const px = new Uint32Array(render({ ...base, impacts }));
    const x = Math.round(320 + (1.86 * 640) / 8.04),
      y = Math.round(320 - (0.72 * 640) / 8.04);
    let area = 0;
    for (let j = y - 15; j < y + 15; j++)
      for (let i = x - 15; i < x + 15; i++) if (px[i + j * 640]) area++;
    return area;
  };
  assert.ok(count([]) > 850);
  assert.ok(count(strike(0.15)) < 80);
  assert.ok(count(strike(0.85)) > 800);
});
test("one tap propagates and dissipates without changing the resting pose", () => {
  for (const id of [1, 2, 3]) {
    const draw = (impacts) => hash(render({ ...pose, id, impacts }));
    const idle = draw([]);
    const wave = draw(strike(0.4));
    assert.notEqual(wave, idle);
    assert.notEqual(wave, draw(strike(0.4, -1.86)));
    assert.notEqual(wave, draw(strike(0.71)));
    assert.equal(draw(strike(2.34)), idle);
  }
});
test("tall tulips and petals stay inside the frame at full bloom", () => {
  for (let i = 0; i < 12; i++) {
    const width = 462;
    const px = new Uint32Array(
      render({
        ...pose,
        width,
        id: 1,
        x: 0.65 * Math.cos(i * 0.76),
        z: i * 0.54,
        bloom: 2.42,
        impacts: strike(0.45),
      }),
    );
    for (let j = 0; j < width; j++) {
      assert.equal(
        px[j] | px[px.length - 1 - j] | px[j * width] | px[(j + 1) * width - 1],
        0,
      );
    }
  }
});
