"use client";

import { useActionState, useEffect, useRef, type FormEvent } from "react";

import { PasswordForm } from "@/components/password-form";

import { loginSpeech } from "./actions";

// Личный сайт одного владельца по HTTP: пароль и так ходит открытым текстом,
// localStorage избавляет от ввода пароля после истечения 30-дневной сессии.
const passwordStorageKey = "speech-password";

export function SpeechLoginForm() {
  const [error, action, loading] = useActionState(loginSpeech, "");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(passwordStorageKey);
    if (saved) formRef.current?.requestSubmit();
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const password = new FormData(event.currentTarget).get("password");
    if (typeof password === "string" && password) {
      window.localStorage.setItem(passwordStorageKey, password);
    }
  };

  return (
    <main lang="ru" className="workouts-theme flex min-h-dvh items-center justify-center bg-[var(--workout-bg)] px-5 text-[var(--workout-text)]">
      <PasswordForm ref={formRef} action={action} onSubmit={handleSubmit} error={error} loading={loading} />
    </main>
  );
}