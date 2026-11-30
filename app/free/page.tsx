"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";

import { unlockFreeLink } from "./api";
import "../workouts/workouts.css";

export default function FreePage() {
  const [password, setPassword] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyMessage("Скопировано");
    } catch {
      setCopyMessage("Не удалось скопировать");
    }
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
        <div className="flex max-w-full flex-col items-center gap-4 text-center">
          <a href={url} className="max-w-full break-all text-xl font-semibold text-[var(--workout-accent)] underline underline-offset-4" rel="noopener noreferrer" target="_blank">{url}</a>
          <button type="button" onClick={handleCopy} className="h-12 rounded-xl bg-[var(--workout-accent)] px-6 font-bold text-[var(--workout-on-accent)]">Скопировать</button>
          {copyMessage && <p role="status" className="text-sm text-[var(--workout-muted)]">{copyMessage}</p>}
          <QRCodeSVG value={url} size={224} marginSize={4} title="QR-код ссылки" />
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
