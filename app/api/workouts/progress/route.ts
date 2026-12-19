import { NextResponse } from "next/server";
import { z } from "zod";

import { withAuth } from "@/app/api/auth/withAuth";
import { ensureJsonStore, updateJsonStore } from "@/server/infrastructure/persistence/json/json-store";
import { updateUserProgress, userProgress } from "@/server/workouts/progress";

const input = z.object({ id: z.number().int().min(1).max(30), done: z.boolean(), comment: z.string().max(2000) });

export const GET = withAuth(async (_request, userId) => {
  const db = await ensureJsonStore();
  return NextResponse.json(userProgress(db.data.workoutProgress, userId));
});

export const PUT = withAuth(async (request, userId) => {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  const { id, done, comment } = parsed.data;
  await updateJsonStore((data) => {
    data.workoutProgress ??= {};
    updateUserProgress(data.workoutProgress, userId, id, { done, comment });
  });
  return NextResponse.json({ done, comment });
});
