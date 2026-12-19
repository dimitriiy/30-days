import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";

import type { NextRequest } from "next/server";

import { hasSpeechAccess, speechCacheControl, speechCookie } from "@/server/speech/access";

import { recordings } from "../../recordings";

type Context = { params: Promise<{ date: string }> };

function getRange(value: string, size: number): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match) return null;
  const [, first, last] = match;
  if (!first && !last) return null;

  const start = first ? Number(first) : Math.max(0, size - Number(last));
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  return start <= end ? { start, end } : null;
}

async function serve(request: NextRequest, { params }: Context): Promise<Response> {
  const headers = new Headers({ "Cache-Control": speechCacheControl });
  if (!hasSpeechAccess(request.cookies.get(speechCookie)?.value)) {
    return new Response(null, { status: 401, headers });
  }

  const { date } = await params;
  const notFound = () => new Response(null, { status: 404, headers });
  if (!recordings.some((recording) => recording.date === date)) return notFound();

  const directory = process.env.SPEECH_COURSE_VIDEO_DIR || join(process.cwd(), ".private", "speech");
  const file = join(directory, `${date}.mp4`);
  const info = await stat(file).catch(() => null);
  if (!info?.isFile() || info.size === 0) return notFound();

  headers.set("Content-Type", "video/mp4");
  headers.set("Accept-Ranges", "bytes");
  const value = request.method === "HEAD" ? null : request.headers.get("range");
  const range = value ? getRange(value, info.size) : null;

  if (value && !range) {
    headers.set("Content-Range", `bytes */${info.size}`);
    return new Response(null, { status: 416, headers });
  }

  if (range) {
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${info.size}`);
    headers.set("Content-Length", String(range.end - range.start + 1));
  } else {
    headers.set("Content-Length", String(info.size));
  }

  const body = request.method === "HEAD"
    ? null
    : Readable.toWeb(createReadStream(file, range ?? undefined)) as ReadableStream<Uint8Array>;
  return new Response(body, { status: range ? 206 : 200, headers });
}

export { serve as GET, serve as HEAD };
