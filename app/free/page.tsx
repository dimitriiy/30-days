"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";

import { unlockFreeLink } from "./api";
import { copyLink } from "./clipboard";
import "../workouts/workouts.css";

export default function FreePage() {
  const [password, setPassword] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const [manualCopy, setManualCopy] = useState(false);

  async function handleCopy() {
    const copied = await copyLink(url);
    setManualCopy(!copied);
    setCopyMessage(copied ? "Скопировано" : "Браузер запретил копирование. Скопируйте ссылку из поля ниже.");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      setUrl(await unlockFreeLink(password));
      setPassword("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось получить ссылку");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="workouts-theme flex min-h-dvh items-center justify-center bg-[var(--workout-bg)] px-5 text-[var(--workout-text)]">
      {url ? (
        <div className="flex w-full max-w-sm flex-col items-center gap-8 py-10 text-center">
          <h1 className="text-2xl font-bold">Как подключить прокси</h1>
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">1. Перейдите по ссылке</h2>
            <a href={url} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--workout-accent)] px-6 font-bold text-[var(--workout-on-accent)]" rel="noopener noreferrer" target="_blank">Открыть ссылку</a>
          </section>
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">2. Или отсканируйте QR-код</h2>
            <QRCodeSVG value={url} size={224} marginSize={4} title="QR-код ссылки" className="mx-auto" />
          </section>
          <section className="w-full border-t border-[var(--workout-border)] pt-6">
            <h2 className="text-sm text-[var(--workout-muted)]">3. Или скопируйте ссылку</h2>
            <button type="button" onClick={handleCopy} className="mt-3 rounded-xl border border-[var(--workout-border)] px-5 py-2 text-sm font-semibold">Скопировать</button>
            {copyMessage && <p role="status" className="mt-2 text-sm text-[var(--workout-muted)]">{copyMessage}</p>}
            {manualCopy && <textarea aria-label="Ссылка для ручного копирования" readOnly value={url} onFocus={(event) => event.currentTarget.select()} className="mt-3 w-full rounded-xl border border-[var(--workout-border)] bg-[var(--workout-card)] p-3 text-sm" />}
          </section>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 text-center">
          <label htmlFor="free-password" className="block font-semibold">Введите пароль</label>
          <input id="free-password" type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} required className="h-12 w-full rounded-xl border border-[var(--workout-border)] bg-[var(--workout-card)] px-4 outline-none focus:border-[var(--workout-accent)]" />
          {error && <p role="alert" className="text-sm text-[var(--workout-error)]">{error}</p>}
          <button type="submit" disabled={loading} className="h-12 rounded-xl bg-[var(--workout-accent)] px-8 font-bold text-[var(--workout-on-accent)] disabled:opacity-50">{loading ? "Проверяем…" : "ОК"}</button>
        </form>
      )}
    </main>
  );
}
