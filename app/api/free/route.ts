import { NextResponse } from "next/server";

import { ensureJsonStore } from "@/server/infrastructure/persistence/json/json-store";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const password = typeof body === "object" && body !== null && "password" in body
    ? body.password
    : null;

  if (typeof password !== "string" || !password) {
    return NextResponse.json({ error: "Введите пароль" }, { status: 400 });
  }

  const { free } = (await ensureJsonStore()).data;
  if (!free?.password || !free.url) {
    return NextResponse.json({ error: "Ссылка не настроена" }, { status: 503 });
  }
  if (password !== free.password) {
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
  }

  try {
    const url = new URL(free.url);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Invalid protocol");
  } catch {
    return NextResponse.json({ error: "Ссылка не настроена" }, { status: 503 });
  }

  return NextResponse.json({ url: free.url }, { headers: { "Cache-Control": "no-store" } });
}
