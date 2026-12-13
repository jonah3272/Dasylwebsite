// Run with node --import tsx --test scripts/check-scenes.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { projects, plates, imagePath } from "../app/projects";
import { stories } from "../app/storyboards";

test("Every published project has a storyboard", () => {
  assert.deepEqual(
    Object.keys(stories).sort(),
    projects.map((p) => p.slug).sort(),
  );
});
for (const project of projects)
  test(
    project.name + " has four bilingual scenes with accessible source artwork",
    () => {
      const s = stories[project.slug],
        art = plates(project);
      assert.equal(s.chapters.length, 4);
      assert.ok(s.finish.length === 1 || s.finish.length === 3);
      for (const strings of [...s.line, ...s.chapters]) {
        assert.equal(strings.length, 2);
        assert.ok(strings.every((line) => line.trim()));
      }
      for (const take of [
        art[0][0],
        ...(project.slug === "amazu" ? ["amazu-plum"] : []),
        s.poster,
        ...s.detail,
        ...s.finish,
      ]) {
        const id = typeof take === "string" ? take : take[0];
        const plate = art.find((a) => a[0] === id);
        assert.ok(
          plate?.[1] && plate[2],
          "No bilingual viewer entry for " + id,
        );
        assert.ok(existsSync("public" + imagePath(id)), id);
        if (typeof take !== "string") {
          assert.ok(
            take[1] >= 0 && take[1] <= 100 && take[2] >= 0 && take[2] <= 100,
          );
          assert.ok(take[3] >= 1);
        }
      }
    },
  );
