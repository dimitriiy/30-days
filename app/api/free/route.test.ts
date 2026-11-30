import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const request = (password: string) => new Request("http://localhost/api/free", {
  method: "POST",
  body: JSON.stringify({ password }),
});

test("free link is returned only for the configured password", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "free-link-test-"));
  const originalCwd = process.cwd();
  try {
    process.chdir(directory);
    const { POST } = await import("./route");
    const { DB_PATH } = await import("@/server/infrastructure/persistence/json/json-store");
    const data = { users: {}, subscribers: [], free: { url: "https://example.com", password: "secret" } };
    await writeFile(DB_PATH, JSON.stringify(data));

    const denied = await POST(request("wrong"));
    assert.equal(denied.status, 401);
    assert.equal(JSON.stringify(await denied.json()).includes(data.free.url), false);

    const allowed = await POST(request("secret"));
    assert.equal(allowed.status, 200);
    assert.deepEqual(await allowed.json(), { url: data.free.url });

    const tgUrl = "tg://resolve?domain=example";
    await writeFile(DB_PATH, JSON.stringify({ ...data, free: { ...data.free, url: tgUrl } }));
    assert.deepEqual(await (await POST(request("secret"))).json(), { url: tgUrl });

    await writeFile(DB_PATH, JSON.stringify({ ...data, free: { ...data.free, url: "javascript:alert(1)" } }));
    assert.equal((await POST(request("secret"))).status, 503);
  } finally {
    process.chdir(originalCwd);
    await rm(directory, { recursive: true, force: true });
  }
});
