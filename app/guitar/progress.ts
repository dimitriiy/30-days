"use client";

import { useEffect, useState } from "react";

const endpoint = "/api/guitar/progress";
type Status = "loading" | "ready" | "saving" | "load-error" | "save-error";

async function getCompleted(options: RequestInit): Promise<Set<number>> {
  const response = await fetch(endpoint, { cache: "no-store", ...options });
  if (!response.ok) throw new Error("Progress request failed");
  const data: { completed: number[] } = await response.json();
  return new Set(data.completed);
}

export function useCourseProgress(): { completed: Set<number>; status: Status; reload: () => void; mark: (id: number, done: boolean) => Promise<void> } {
  const [completed, setCompleted] = useState<Set<number>>(() => new Set());
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getCompleted({ signal: controller.signal }).then(value => {
      if (controller.signal.aborted) return;
      setCompleted(value);
      setStatus("ready");
    }, () => {
      if (!controller.signal.aborted) setStatus("load-error");
    });
    return () => controller.abort();
  }, [attempt]);

  function reload(): void {
    setStatus("loading");
    setAttempt(value => value + 1);
  }

  async function mark(id: number, done: boolean): Promise<void> {
    if (status !== "ready" && status !== "save-error") return;
    const next = new Set(completed);
    if (done) next.add(id);
    else next.delete(id);
    setCompleted(next);
    setStatus("saving");
    try {
      setCompleted(await getCompleted({ method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, done }) }));
      setStatus("ready");
    } catch {
      setCompleted(completed);
      setStatus("save-error");
    }
  }

  return { completed, status, reload, mark };
}
