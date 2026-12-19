import { lessons } from "@/app/guitar/course-data";
import { ensureJsonStore, updateJsonStore } from "@/server/infrastructure/persistence/json/json-store";

const lessonIds = new Set(lessons.map(lesson => lesson.id));
const headers = { "Cache-Control": "no-store" };

function isUpdate(value: unknown): value is { id: number; done: boolean } {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "number" && lessonIds.has(value.id) &&
    "done" in value && typeof value.done === "boolean";
}

// A single shared progress record, deliberately public. No account data is exposed.
export async function GET(): Promise<Response> {
  const db = await ensureJsonStore();
  return Response.json({ completed: db.data.guitarCompletedLessons ?? [] }, { headers });
}

export async function PUT(request: Request): Promise<Response> {
  const input: unknown = await request.json().catch(() => null);
  if (!isUpdate(input)) return Response.json({ error: "Некорректный урок или статус" }, { status: 400, headers });
  const { id, done } = input;
  const completed = await updateJsonStore(data => {
    const next = new Set(data.guitarCompletedLessons ?? []);
    if (done) next.add(id);
    else next.delete(id);
    return data.guitarCompletedLessons = [...next].sort((a, b) => a - b);
  });
  return Response.json({ completed }, { headers });
}
