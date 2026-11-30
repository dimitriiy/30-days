import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const password =
    typeof body === "object" && body !== null && "password" in body
      ? body.password
      : null;

  if (typeof password !== "string" || !password) {
    return NextResponse.json({ error: "Введите пароль" }, { status: 400 });
  }

  const { FREE_URL: url, FREE_PASSWORD: expectedPassword } = process.env;
  if (!expectedPassword) {
    return NextResponse.json({ error: "Пароль не задан" }, { status: 503 });
  }
  if (!url) {
    return NextResponse.json({ error: "Ссылка не задана" }, { status: 503 });
  }
  if (password !== expectedPassword) {
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
  }

  try {
    const protocol = new URL(url).protocol;
    if (!["http:", "https:", "tg:"].includes(protocol))
      throw new Error("Invalid protocol");
  } catch {
    return NextResponse.json(
      { error: "Ссылка указана неверно" },
      { status: 503 },
    );
  }

  return NextResponse.json(
    { url },
    { headers: { "Cache-Control": "no-store" } },
  );
}
