import assert from "node:assert/strict";
import { test } from "node:test";

import { copyLink } from "./clipboard";

test("copies on HTTPS, falls back on HTTP, and reports blocked copying", async () => {
  const names = ["navigator", "document", "HTMLElement"] as const;
  const descriptors = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
  const url = "tg://resolve?domain=example";
  let removed = 0;
  let restored = 0;
  let legacyResult = true;
  let legacyThrows = false;
  class Element { focus() { restored++; } }
  const input = {
    value: "", readOnly: false, style: {},
    focus() {}, select() {}, setSelectionRange() {},
    remove() { removed++; },
  };
  const setGlobal = (name: string, value: unknown) => Object.defineProperty(globalThis, name, { value, configurable: true });
  try {
    setGlobal("HTMLElement", Element);
    setGlobal("document", {
      activeElement: new Element(),
      createElement: () => input,
      body: { appendChild() {} },
      execCommand(command: string) {
        assert.equal(command, "copy");
        assert.equal(input.value, url);
        if (legacyThrows) throw new Error("Denied");
        return legacyResult;
      },
    });
    setGlobal("navigator", { clipboard: { async writeText(value: string) { assert.equal(value, url); } } });
    assert.equal(await copyLink(url), true);
    assert.equal(removed, 0);

    setGlobal("navigator", {});
    assert.equal(await copyLink(url), true);

    setGlobal("navigator", { clipboard: { async writeText() { throw new Error("Denied"); } } });
    assert.equal(await copyLink(url), true);
    legacyResult = false;
    assert.equal(await copyLink(url), false);
    legacyThrows = true;
    assert.equal(await copyLink(url), false);
    assert.equal(removed, 4);
    assert.equal(restored, 4);
  } finally {
    names.forEach((name, index) => {
      const descriptor = descriptors[index];
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
});
