import { ArrowDownRight, CalendarDays, Check, ListChecks, Lock, Mic } from "lucide-react";
import type { Metadata } from "next";
import { cookies } from "next/headers";

import { hasSpeechAccess, speechCookie } from "@/server/speech/access";

import { SpeechLoginForm } from "./login-form";
import { type Note, type Recording, recordings } from "./recordings";
import "../workouts/workouts.css";

const courseTitle = "Базовый курс ораторского искусства • Красивая речь";

export const metadata: Metadata = {
  title: courseTitle,
  robots: { index: false, follow: false },
};

const feedbackGroups = {
  strengths: { title: "Что получается", icon: Check },
  improvements: { title: "Что улучшить", icon: ArrowDownRight },
  homework: { title: "Задания", icon: ListChecks },
};

function FeedbackBlock({ notes, kind }: { notes: Note[]; kind: keyof typeof feedbackGroups }) {
  const { title, icon: Icon } = feedbackGroups[kind];

  return (
    <section className={`rounded-2xl border border-[var(--workout-border)] bg-[var(--workout-card)] p-5 sm:p-6 ${kind === "homework" ? "md:col-span-2" : ""}`}>
      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[var(--workout-accent)]">
        <Icon size={20} aria-hidden="true" />
        {title}
      </h3>
      <ul className={`grid gap-y-4 ${kind === "homework" ? "gap-x-8 md:grid-cols-2" : ""}`}>
        {notes.map(({ time, label, text }) => (
          <li key={label} className="border-t border-[var(--workout-border)] pt-4">
            <p className="font-semibold">{label}</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--workout-detail)] sm:text-base">{text}</p>
            <p className="mt-2 font-mono text-xs tabular-nums text-[var(--workout-muted)]">{time}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecordingCard({ recording, number }: { recording: Recording; number: number }) {
  const { date, dateLabel, duration, title, strengths, improvements, homework } = recording;
  return (
    <article id={`recording-${date}`} className="scroll-mt-6 space-y-4 rounded-3xl border border-[var(--workout-border)] bg-[var(--workout-surface)] p-4 target:border-[var(--workout-accent)] sm:p-7">
      <header className="flex items-start gap-4">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--workout-chip)] font-mono text-sm text-[var(--workout-accent)]">
          {String(number).padStart(2, "0")}
        </span>
        <div>
          <p className="text-sm text-[var(--workout-muted)]"><time dateTime={date}>{dateLabel}</time> · {duration}</p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        </div>
      </header>
      <video
        aria-label={`Видео: ${title}`}
        className="aspect-video w-full rounded-2xl border border-[var(--workout-border)] bg-black"
        src={`/speech/video/${date}`}
        controls
        playsInline
        preload="metadata"
      >
        Ваш браузер не поддерживает воспроизведение видео.
      </video>
      <div className="grid gap-3 md:grid-cols-2">
        {strengths.length > 0 && <FeedbackBlock notes={strengths} kind="strengths" />}
        <FeedbackBlock notes={improvements} kind="improvements" />
        <FeedbackBlock notes={homework} kind="homework" />
      </div>
    </article>
  );
}

export default async function SpeechCoursePage() {
  if (!hasSpeechAccess((await cookies()).get(speechCookie)?.value)) return <SpeechLoginForm />;

  return (
    <main lang="ru" className="min-h-dvh bg-[var(--workout-bg)] px-4 py-8 text-[var(--workout-text)] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-3xl border border-[var(--workout-accent-border)] bg-linear-to-br from-[var(--workout-surface)] to-[var(--workout-sheet)] p-6 sm:p-10">
          <div className="mb-6 flex items-center justify-between gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-[var(--workout-accent)] text-[var(--workout-on-accent)]">
              <Mic size={24} aria-hidden="true" />
            </span>
            <span className="flex items-center gap-2 text-xs font-medium text-[var(--workout-muted)]">
              <Lock size={14} aria-hidden="true" /> Личный архив
            </span>
          </div>
          <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">{courseTitle}</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--workout-muted)] sm:text-base">
            Два выступления, обратная связь преподавателя и упражнения для самостоятельной практики.
          </p>
        </header>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <nav aria-labelledby="recording-nav-title" className="rounded-3xl border border-[var(--workout-border)] bg-[var(--workout-surface)] p-4 lg:sticky lg:top-8">
            <h2 id="recording-nav-title" className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-[var(--workout-accent)]">
              <CalendarDays size={17} aria-hidden="true" />
              Записи по дням
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {recordings.map(({ date, dateLabel, title }) => (
                <li key={date}>
                  <a href={`#recording-${date}`} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--workout-border)] bg-[var(--workout-card)] px-3 py-3 hover:bg-[var(--workout-hover)] focus-visible:outline-2 focus-visible:outline-[var(--workout-accent)]">
                    <span>
                      <time dateTime={date} className="block text-sm font-semibold">{dateLabel}</time>
                      <span className="mt-0.5 block text-xs text-[var(--workout-muted)]">{title}</span>
                    </span>
                    <ArrowDownRight size={16} aria-hidden="true" className="shrink-0 text-[var(--workout-accent)]" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="grid min-w-0 gap-5">
            {recordings.map((recording, index) => (
              <RecordingCard key={recording.date} recording={recording} number={index + 1} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
