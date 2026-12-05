import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { getChapter } from "../../data";

type FileContext = { params: Promise<{ path: string[] }> };

const types: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  woff2: "font/woff2",
};

export async function GET(_request: Request, { params }: FileContext) {
  const { path } = await params;
  if (!path.length || path.some((part) => !/^[a-z0-9._-]+$/.test(part) || part === ".." || part === ".")) {
    return new Response("Not found", { status: 404 });
  }
  const file = path.at(-1)!;
  const extension = file.split(".").at(-1)!;
  let directory = "ai-dev-live-2026-presentations";

  if (path[0] === "transcripts" && path.length === 2 && extension === "txt" && getChapter(file.slice(0, -4))) {
    directory = "ai-dev-live-2026-transcripts";
    path.shift();
  } else if (path.length === 1 && extension === "pdf" && getChapter(file.replace(/(\.en)?\.pdf$/, ""))?.slides === "pdf") {
    // Published PDF slides, including the additional English edition of ai-review.
    if (file.endsWith(".en.pdf") && file !== "ai-review.en.pdf") return new Response("Not found", { status: 404 });
  } else if (path[0] === "agent-setup-fall-2026" && ["html", "css", "jpg", "png", "webp", "woff2"].includes(extension)) {
    if (path.length < 2 || (path.length > 2 && path[1] !== "assets")) return new Response("Not found", { status: 404 });
  } else {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(join(process.cwd(), directory, ...path));
    const headers: Record<string, string> = {
      "Content-Type": types[extension],
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=86400",
    };
    if (extension === "html") headers["Content-Security-Policy"] = "sandbox allow-scripts";
    if (extension === "woff2") headers["Access-Control-Allow-Origin"] = "*";
    return new NextResponse(data, { headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
