// Run with node --import tsx --test scripts/check-studio.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { projects, dimensions, imagePath, thumbnail } from "../app/projects";
import { boardLink, boardPalette, parseBoard, pickProjects, tiles, briefReferences } from "../app/BoardArt";
import { makeLeaves, inks, pigment } from "../app/PaperMesh";

test("Each of the 220 paper leaves has an orthonormal frame", () => {
  const sheets = makeLeaves(220);
  assert.equal(sheets.length, 220);
  const close = (a: number, b: number) => assert.ok(Math.abs(a-b) < 1e-9);
  for (const s of sheets) {
    assert.ok(Object.values(s).every(Number.isFinite));
    close(Math.hypot(s.ux, s.uy), 1);
    close(Math.hypot(s.vx, s.vy, s.vz), 1);
    close(Math.hypot(s.tx, s.ty, s.tz), 1);
    close(s.tx*s.ux+s.ty*s.uy, 0);
    close(s.tx*s.vx+s.ty*s.vy+s.tz*s.vz, 0);
    close(s.ux*s.vx+s.uy*s.vy, 0);
  }
});

test("Every ink set loops without a discontinuity and points to real work", () => {
  for (const ink of inks) {
    if (ink.slug) assert.ok(projects.includes(ink as typeof projects[number]));
    const palette = ink.palette;
    for (const t of [-1, -Number.EPSILON, 0, .4375, .99, 1, 6000]) {
      const rgb = pigment(palette, t);
      assert.ok(rgb.every(c => c >= 0 && c <= 255));
      const next = pigment(palette, t+1);
      assert.ok(rgb.every((c,i) => Math.abs(c-next[i]) < 1e-7));
    }
  }
});

const origin = "https://dasyl-suman.statler.chatgpt.site";
const ids = projects.map(p => p.slug);
const count = 2 ** ids.length - 1;
test("Shared links reject unknown or duplicate selections and preserve order", () => {
  const input = ["amazu", "unknown", "amazu", "frutiva", "name@example.com", "#", "budget=5000"];
  assert.equal(boardLink(input, true), "/es#board=amazu.frutiva");
  assert.deepEqual(parseBoard("#board="+input.join(".")), ["amazu","frutiva"]);
  assert.deepEqual(parseBoard("#contact"), []);
  assert.deepEqual(parseBoard("#board=unknown"), []);
  assert.deepEqual(tiles([]), []);
  assert.equal(briefReferences([], false, origin, "Client notes"), "Client notes");
});

test("All " + count + " nonempty selections have real artwork, swatches and working links in both languages", () => {
  for (const p of projects) {
    assert.ok(existsSync("public"+thumbnail(p.cover||p.slug).src));
  }
  for (let mask=1;mask<=count;mask++) {
    const slugs = ids.filter((_,n) => mask & (1 << n)).reverse();
    const list = pickProjects(slugs);
    const rows = tiles(list);
    if (slugs.length > 1) assert.equal(rows.flat().length, slugs.length);
    for (const row of rows) {
      assert.ok(row.length > 0 && row.length <= 3);
      for (const src of row) {
        assert.ok(dimensions(src), src);
        assert.ok(existsSync("public"+imagePath(src)), src);
      }
    }
    const colors = boardPalette(list);
    assert.ok(colors.length >= 3 && colors.length <= 10);
    assert.ok(colors.every(color => /^#[0-9a-f]{6}$/i.test(color)));
    for (const es of [false, true]) {
      const url = new URL(boardLink(slugs,es), origin);
      assert.equal(url.pathname, es ? "/es" : "/");
      assert.deepEqual(parseBoard(url.hash), slugs);
      const text = "z".repeat(600);
      const ref = briefReferences(slugs, es, origin, text);
      assert.ok(ref.includes(url.href) && ref.endsWith(text) && ref.length <= 800);
    }
  }
});
