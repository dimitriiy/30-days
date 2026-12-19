"use client";

import { useActionState } from "react";

import { PasswordForm } from "@/components/password-form";

import { loginSpeech } from "./actions";

export function SpeechLoginForm() {
  const [error, action, loading] = useActionState(loginSpeech, "");
  return (
    <main lang="ru" className="workouts-theme flex min-h-dvh items-center justify-center bg-[var(--workout-bg)] px-5 text-[var(--workout-text)]">
      <PasswordForm action={action} error={error} loading={loading} />
    </main>
  );
}
