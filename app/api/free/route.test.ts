import assert from "node:assert/strict";
import { test } from "node:test";

import { POST } from "./route";

const request = (password: string) => new Request("http://localhost/api/free", {
  method: "POST",
  body: JSON.stringify({ password }),
});

test("free link is returned only for the configured password", async () => {
  const previousUrl = process.env.FREE_URL;
  const previousPassword = process.env.FREE_PASSWORD;
  try {
    delete process.env.FREE_URL;
    delete process.env.FREE_PASSWORD;
    const noPassword = await POST(request("secret"));
    assert.equal(noPassword.status, 503);
    assert.deepEqual(await noPassword.json(), { error: "Пароль не задан" });

    process.env.FREE_PASSWORD = "secret";
    const noUrl = await POST(request("secret"));
    assert.equal(noUrl.status, 503);
    assert.deepEqual(await noUrl.json(), { error: "Ссылка не задана" });

    process.env.FREE_URL = "https://example.com";
    const denied = await POST(request("wrong"));
    assert.equal(denied.status, 401);
    assert.equal(JSON.stringify(await denied.json()).includes(process.env.FREE_URL), false);

    const allowed = await POST(request("secret"));
    assert.equal(allowed.status, 200);
    assert.deepEqual(await allowed.json(), { url: process.env.FREE_URL });

    process.env.FREE_URL = "tg://resolve?domain=example";
    assert.deepEqual(await (await POST(request("secret"))).json(), { url: process.env.FREE_URL });

    process.env.FREE_URL = "javascript:alert(1)";
    const invalidUrl = await POST(request("secret"));
    assert.equal(invalidUrl.status, 503);
    assert.deepEqual(await invalidUrl.json(), { error: "Ссылка указана неверно" });
  } finally {
    if (previousUrl === undefined) delete process.env.FREE_URL;
    else process.env.FREE_URL = previousUrl;
    if (previousPassword === undefined) delete process.env.FREE_PASSWORD;
    else process.env.FREE_PASSWORD = previousPassword;
  }
});
