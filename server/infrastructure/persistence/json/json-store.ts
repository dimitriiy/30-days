import path from "path";

import { JSONFilePreset } from "lowdb/node";

import type { User } from "@/entities/user/model/types";

export const DB_PATH = path.join(process.cwd(), "db.json");

interface Data {
  users: Record<string, User>;
  subscribers: number[];
  workoutProgress?: Record<string, Record<string, { done: boolean; comment: string }>>;
  guitarCompletedLessons?: number[];
}

const defaultData: Data = {
  users: {},
  subscribers: [],
  workoutProgress: {},
};

export type JsonDb = Awaited<ReturnType<typeof JSONFilePreset<Data>>>;

let dbPromise: Promise<JsonDb> | null = null;
let writes = Promise.resolve();

async function readJsonStore(): Promise<JsonDb> {
  dbPromise ??= JSONFilePreset<Data>(DB_PATH, defaultData);
  const db = await dbPromise;
  // Other server processes can update db.json between requests.
  await db.read();
  return db;
}

export async function ensureJsonStore(): Promise<JsonDb> {
  await writes;
  return readJsonStore();
}

export function updateJsonStore<T>(update: (data: Data) => T): Promise<T> {
  const write = writes.then(async () => {
    const db = await readJsonStore();
    const result = update(db.data);
    await db.write();
    return result;
  });
  writes = write.then(() => undefined, () => undefined);
  return write;
}
