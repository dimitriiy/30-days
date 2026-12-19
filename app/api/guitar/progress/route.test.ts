import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { lessons } from "../../../guitar/course-data";

const progressUrl = "http://localhost/api/guitar/progress";

function put(body: object): Request {
  return new Request(progressUrl, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

test("the course has 24 ordered lessons with usable diagrams", () => {
  assert.deepEqual(lessons.map(lesson => lesson.id), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const { diagram, tasks } of lessons) {
    assert.equal(tasks.length, 3);
    assert.ok(diagram.examples.length > 0);
    assert.ok(diagram.examples.every(example => example.steps.length > 0));
  }
});

test("anonymous marks share one persisted record, are idempotent and can be removed", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "guitar-progress-"));
  const cwd = process.cwd();
  try {
    process.chdir(directory);
    const { GET, PUT } = await import("./route");
    const empty = await GET();
    assert.equal(empty.headers.get("cache-control"), "no-store");
    assert.deepEqual(await empty.json(), { completed: [] });
    for (const body of [{ id: 25, done: true }, { id: 1.5, done: true }, { id: 1, done: "yes" }]) {
      assert.equal((await PUT(put(body))).status, 400);
    }
    const responses = await Promise.all([PUT(put({ id: 1, done: true })), PUT(put({ id: 24, done: true })), PUT(put({ id: 1, done: true }))]);
    assert.ok(responses.every(response => response.ok));
    assert.deepEqual(await (await GET()).json(), { completed: [1, 24] });
    assert.deepEqual(await (await PUT(put({ id: 1, done: false }))).json(), { completed: [24] });
    const stored = JSON.parse(await readFile(path.join(directory, "db.json"), "utf8"));
    assert.deepEqual(stored.guitarCompletedLessons, [24]);
    assert.deepEqual(stored.users, {});
  } finally {
    process.chdir(cwd);
    await rm(directory, { recursive: true, force: true });
  }
});
