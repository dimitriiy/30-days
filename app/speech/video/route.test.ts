import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { NextRequest } from "next/server";

import { createSpeechSession, hasSpeechAccess, speechCookie, speechSessionMaxAge } from "@/server/speech/access";

import { GET, HEAD } from "./[date]/route";

test("speech video requires a configured password and serves private byte ranges", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "speech-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const keys = ["FREE_PASSWORD", "AUTH_SECRET", "SPEECH_COURSE_VIDEO_DIR"] as const;
  const previous = keys.map((key) => process.env[key]);
  t.after(() => {
    keys.forEach((key, index) => {
      const value = previous[index];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    });
  });
  const date = "2026-12-03";
  const request = (options?: RequestInit) => new NextRequest(`http://localhost/speech/video/${date}`, options);
  const context = (value = date) => ({ params: Promise.resolve({ date: value }) });
  process.env.SPEECH_COURSE_VIDEO_DIR = directory;
  process.env.AUTH_SECRET = "fixture-secret-longer-than-thirty-two-characters";
  await writeFile(join(directory, `${date}.mp4`), "0123456789");

  delete process.env.FREE_PASSWORD;
  assert.deepEqual(createSpeechSession("test"), { error: "Вход пока не настроен" });
  process.env.FREE_PASSWORD = "test";
  assert.deepEqual(createSpeechSession("wrong"), { error: "Неверный пароль" });
  const session = createSpeechSession("test");
  assert.ok("token" in session);
  const cookie = `${speechCookie}=${session.token}`;

  const denied = await GET(request({ headers: { range: "bytes=0-2" } }), context());
  assert.equal(denied.status, 401);
  assert.equal(denied.headers.get("www-authenticate"), null);
  assert.equal((await GET(request({ headers: { cookie: `${speechCookie}=wrong` } }), context())).status, 401);
  assert.equal((await GET(request({ headers: { cookie } }), context("not-a-recording"))).status, 404);
  assert.equal((await GET(request({ headers: { cookie } }), context("2026-12-15"))).status, 404);

  const full = await GET(request({ headers: { cookie } }), context());
  assert.equal(full.status, 200);
  assert.equal(full.headers.get("cache-control"), "private, no-store");
  assert.equal(full.headers.get("content-type"), "video/mp4");
  assert.equal(await full.text(), "0123456789");

  const head = await HEAD(request({ method: "HEAD", headers: { cookie } }), context());
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-length"), "10");
  assert.equal(head.body, null);

  for (const [range, expectedHeader, expectedBody] of [
    ["bytes=1-3", "bytes 1-3/10", "123"],
    ["bytes=8-", "bytes 8-9/10", "89"],
    ["bytes=-2", "bytes 8-9/10", "89"],
  ]) {
    const partial = await GET(request({ headers: { cookie, range } }), context());
    assert.equal(partial.status, 206);
    assert.equal(partial.headers.get("content-range"), expectedHeader);
    assert.equal(await partial.text(), expectedBody);
  }

  const invalid = await GET(request({ headers: { cookie, range: "bytes=10-" } }), context());
  assert.equal(invalid.status, 416);
  assert.equal(invalid.headers.get("content-range"), "bytes */10");

  process.env.FREE_PASSWORD = "changed";
  assert.equal(hasSpeechAccess(session.token), false);
  process.env.FREE_PASSWORD = "test";
  const inThirtyDays = Date.now() + speechSessionMaxAge * 1000;
  t.mock.method(Date, "now", () => inThirtyDays);
  assert.equal(hasSpeechAccess(session.token), false);
});
