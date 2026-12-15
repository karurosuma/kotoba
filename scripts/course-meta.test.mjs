import assert from "node:assert/strict";
import test from "node:test";
import { courseMetaFrom } from "./course-meta.mjs";

test("course id falls back to the file name", () => {
  assert.deepEqual(courseMetaFrom("jlpt-n5-1.json", {}), {
    id: "jlpt-n5-1",
    file: "jlpt-n5-1.json",
    title: { ja: "jlpt-n5-1", zh: "jlpt-n5-1" },
  });
});

test("explicit id and title win", () => {
  const meta = courseMetaFrom("/contents/Foo.json", {
    id: "N5-Extra",
    title: { ja: "五", zh: "五級" },
  });
  assert.equal(meta.id, "n5-extra");
  assert.equal(meta.file, "Foo.json");
  assert.deepEqual(meta.title, { ja: "五", zh: "五級" });
});
