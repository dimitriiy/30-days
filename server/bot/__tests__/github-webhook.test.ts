import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

import { POST } from "../../../app/api/github-webhook/route";

const originalSecret = process.env.GITHUB_WEBHOOK_SECRET;
const secret = "test-webhook-secret";
const body = JSON.stringify({ ref: "refs/heads/master" });

before(() => {
  process.env.GITHUB_WEBHOOK_SECRET = secret;
});

after(() => {
  if (originalSecret === undefined) {
    delete process.env.GITHUB_WEBHOOK_SECRET;
  } else {
    process.env.GITHUB_WEBHOOK_SECRET = originalSecret;
  }
});

function createRequest(signature: string | null, event = "push"): Request {
  const headers = new Headers({ "x-github-event": event });
  if (signature) headers.set("x-hub-signature-256", signature);

  return new Request("http://localhost/api/github-webhook", {
    method: "POST",
    headers,
    body,
  });
}

test("rejects requests without a valid signature", async () => {
  const missing = await POST(createRequest(null));
  const invalid = await POST(createRequest("sha256=invalid"));

  assert.equal(missing.status, 401);
  assert.equal(invalid.status, 401);
});

test("accepts signed non-push events without deploying", async () => {
  const signature =
    "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
  const response = await POST(createRequest(signature, "ping"));

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});

test("starts deployment through PM2 and reports launch failures", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "deploy-webhook-"));
  const previousPath = process.env.PATH;
  const executable = path.join(directory, "pm2");
  const signature = "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
  try {
    process.env.PATH = `${directory}${path.delimiter}${previousPath ?? ""}`;
    await writeFile(executable, '#!/bin/sh\nprintf "%s\\n" "$@" > "$0.args"\n', { mode: 0o755 });
    const response = await POST(createRequest(signature));
    assert.equal(response.status, 202);
    assert.deepEqual(await response.json(), { ok: true, started: true });
    assert.deepEqual((await readFile(`${executable}.args`, "utf8")).trim().split("\n"), [
      "start", path.resolve("deploy.pm2.json"), "--only", "deployment", "--update-env",
    ]);

    await writeFile(executable, "#!/bin/sh\nexit 1\n");
    const failed = await POST(createRequest(signature));
    assert.equal(failed.status, 503);
    assert.deepEqual(await failed.json(), { error: "Failed to start deployment" });
  } finally {
    if (previousPath === undefined) delete process.env.PATH;
    else process.env.PATH = previousPath;
    await rm(directory, { recursive: true, force: true });
  }
});
