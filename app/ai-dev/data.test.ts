import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { getChapter, getChapters, getSlideUrl } from "./data";
import { GET } from "./files/[...path]/route";

const chapters = getChapters();

test("all 18 talks have a readable chapter, transcript and available slides", () => {
  assert.equal(chapters.length, 18);
  assert.equal(new Set(chapters.map(({ slug }) => slug)).size, chapters.length);
  for (const chapter of chapters) {
    assert.equal(getChapter(chapter.slug), chapter);
    assert.ok(chapter.takeaways.length > 0);
    assert.ok(chapter.sections.length > 0);
    assert.ok(chapter.sections.every(({ blocks }) => blocks.length > 0));
    assert.ok(existsSync(join("ai-dev-live-2026-transcripts", `${chapter.slug}.txt`)));
    if (chapter.slides === "pdf") {
      assert.ok(existsSync(join("ai-dev-live-2026-presentations", `${chapter.slug}.pdf`)));
      assert.ok(existsSync(join("public/ai-dev/covers", `${chapter.slug}.jpg`)));
      assert.equal(getSlideUrl(chapter), `/ai-dev/files/${chapter.slug}.pdf`);
    }
  }
  assert.equal(getSlideUrl(getChapter("ai-core-security")!), null);
  assert.equal(getSlideUrl(getChapter("agent-setup-fall-2026")!), "/ai-dev/files/agent-setup-fall-2026/index.html");
});

test("file route serves only published materials", async () => {
  const request = new Request("http://localhost/ai-dev/files/company-2027.pdf");
  const context = (path: string[]) => ({ params: Promise.resolve({ path }) });
  const pdf = await GET(request, context(["company-2027.pdf"]));
  assert.equal(pdf.status, 200);
  assert.equal(pdf.headers.get("content-type"), "application/pdf");
  assert.equal(new TextDecoder().decode((await pdf.arrayBuffer()).slice(0, 5)), "%PDF-");
  const transcript = await GET(request, context(["transcripts", "quality.txt"]));
  assert.equal(transcript.status, 200);
  assert.match(await transcript.text(), /^.{10,}/);
  const html = await GET(request, context(["agent-setup-fall-2026", "index.html"]));
  assert.equal(html.headers.get("content-security-policy"), "sandbox allow-scripts");
  assert.equal((await GET(request, context(["..", "package.json"]))).status, 404);
  assert.equal((await GET(request, context(["ai-core-security.pdf"]))).status, 404);
});
