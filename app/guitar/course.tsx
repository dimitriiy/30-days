"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, Clock3, Guitar, Headphones, Layers3, List, PenLine } from "lucide-react";
import { lessons, minutesPerLesson, modules, type Lesson } from "./course-data";
import { FifthsCircle } from "./fifths-circle";
import { ModuleQuiz } from "./module-quiz";
import { LessonDiagram } from "./diagrams";
import { useCourseProgress } from "./progress";
import { songExamples } from "./song-examples";

const formatNumber = (number: number) => String(number).padStart(2, "0");

function HeroArt() {
  return (
    <svg className="guitar-hero-art" viewBox="0 0 510 300" fill="none" aria-hidden="true">
      <defs>
        <pattern id="guitar-grid" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0V27" stroke="#c6dfbd" strokeOpacity=".15" /></pattern>
      </defs>
      <path d="M0 0h510v300H0z" fill="url(#guitar-grid)" />
      <g transform="translate(289 151) rotate(-23)">
        {[48, 73, 99, 125].map(radius => <circle key={radius} r={radius} stroke="#bbdaba" strokeOpacity=".24" />)}
        <circle r="125" stroke="#beddbe" strokeOpacity=".32" strokeDasharray="2 6" />
        <path d="M-171 0H171M0-137V137" stroke="#d7f0cb" strokeOpacity=".3" strokeDasharray="3 5" />
        <path d="M-58-99C-91-102-100-61-86-27c14 33 53 89 73 115 7 9 19 9 26 0 20-26 59-82 73-115 14-34 5-75-28-72-19 2-38 13-58 13S-39-97-58-99Z" fill="#eff5d3" />
        <path d="M-57-88C-84-92-88-54-75-27c16 35 48 78 71 108 2 3 6 3 8 0 23-30 55-73 71-108 13-27 9-65-18-61C36-84 19-75 0-75s-36-9-57-13Z" stroke="#2b493a" strokeOpacity=".4" />
        <path d="M-59 8c34 0 32-32 62-32s29 32 56 32M-59-3c34 0 32-32 62-32S32-3 59-3M-59 19c34 0 32-32 62-32s29 32 56 32M-59 30c34 0 32-32 62-32s29 32 56 32" stroke="#2e5240" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="3" cy="-48" r="6" fill="#e69a72" />
      </g>
      <path d="M93 184v16m-8-8h16m334-73v16m-8-8h16M390 48v12m-6-6h12" stroke="#e9a47e" strokeWidth="1.5" />
      <circle cx="169" cy="54" r="4" fill="#e9a47e" /><circle cx="412" cy="218" r="3" fill="#cfe2b8" />
      <g fill="#d0e6c6" fontFamily="monospace" fontSize="10" letterSpacing="2"><text x="64" y="261">E A D G B E</text><text x="403" y="262">FIG. 01</text></g>
    </svg>
  );
}

function CourseHero({ started, onStart }: { started: boolean; onStart: () => void }) {
  return (
    <section className="guitar-hero" aria-labelledby="guitar-title">
      <HeroArt />
      <div className="guitar-hero-copy">
        <p className="guitar-eyebrow"><span /> ОТ ПЕРВОЙ ФРАЗЫ ДО ДЕМО</p>
        <h1 id="guitar-title">Научись сочинять музыку на гитаре</h1>
        <p className="guitar-hero-description">Мелодия, гармония и тяжёлые риффы. Разбирай по одному приёму за раз и превращай его в свою музыку.</p>
        <div className="guitar-hero-actions">
          <button type="button" className="guitar-button guitar-button--hero" onClick={onStart}>{started ? "Продолжить курс" : "Начать курс"}<ArrowDown size={16} aria-hidden="true" /></button>
          <span><Clock3 size={15} aria-hidden="true" /> {minutesPerLesson} мин на урок</span>
        </div>
      </div>
    </section>
  );
}

function CourseIndex({ active, completed, onSelect }: { active: number; completed: Set<number>; onSelect: (id: number, jump?: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="guitar-sidebar" data-open={open}>
      <button className="guitar-index-toggle" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="guitar-index"><List size={18} aria-hidden="true" /> Содержание курса <ChevronDown size={16} aria-hidden="true" /></button>
      <nav id="guitar-index" className="guitar-index" aria-label="Содержание курса">
        <div className="guitar-index-heading"><List size={19} aria-hidden="true" /><h2>Содержание</h2></div>
        <p className="guitar-index-meta">{modules.length} модулей · {lessons.length} урока</p>
        {modules.map((module, index) => {
          const current = module.lessons.some(lesson => lesson.id === active);
          const done = module.lessons.filter(lesson => completed.has(lesson.id)).length;
          return (
            <div key={module.title} className="guitar-index-module" data-current={current}>
              <button type="button" className="guitar-module-button" aria-current={current ? "true" : undefined} onClick={() => {
                onSelect(current ? active : (module.lessons.find(lesson => !completed.has(lesson.id)) ?? module.lessons[0]).id, !open);
              }}>
                <span className="guitar-module-number">{formatNumber(index + 1)}</span>
                <span><strong>{module.title}</strong><small>{done} / {module.lessons.length} пройдено</small></span>
                {current ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />}
              </button>
              {current && <ol className="guitar-index-lessons">{module.lessons.map(lesson => <li key={lesson.id}>
                <button type="button" aria-current={lesson.id === active ? "step" : undefined} onClick={() => { onSelect(lesson.id); setOpen(false); }}>
                  {completed.has(lesson.id) ? <Check size={14} aria-label="Выполнен" /> : <span aria-hidden="true">{formatNumber(lesson.id)}</span>}
                  {lesson.title}
                </button>
              </li>)}</ol>}
            </div>
          );
        })}
        <p className="guitar-sidebar-note">Не спеши: повторить занятие — тоже практика.</p>
      </nav>
    </aside>
  );
}

function LessonPractice({ lesson }: { lesson: Lesson }) {
  return (
    <section className="guitar-panel guitar-practice">
      <div className="guitar-diagram-heading">
        <span className="guitar-icon guitar-icon--peach"><PenLine size={17} aria-hidden="true" /></span>
        <div><p className="guitar-eyebrow">ТВОЯ ОЧЕРЕДЬ</p><h3>Задание</h3></div>
      </div>
      <ol className="guitar-tasks">
        {lesson.tasks.map((task, index) => <li key={task}><span aria-hidden="true">{formatNumber(index + 1)}</span><p>{task}</p></li>)}
      </ol>
      <p className="guitar-result"><strong>Что сохранить</strong>{lesson.result}</p>
      {lesson.workshop && <details key={lesson.id} className="guitar-theory-detail">
        <summary>Расширенный урок: {lesson.workshop.title}</summary>
        <ol className="guitar-tasks">
          {lesson.workshop.steps.map(([title, text], index) => <li key={title}>
            <span aria-hidden="true">{formatNumber(index + 1)}</span><div><strong>{title}</strong><p>{text}</p></div>
          </li>)}
        </ol>
        <p><strong>Попробуй без подсказки. </strong>{lesson.workshop.challenge}</p>
        <details className="guitar-theory-detail">
          <summary>Сверить ответ</summary>
          <p>{lesson.workshop.answer}</p>
        </details>
        <p className="guitar-caption">{lesson.workshop.source}</p>
      </details>}
    </section>
  );
}

function LessonSong({ example }: { example: (typeof songExamples)[number] }) {
  const { song: [title, url], fragment, listen, apply, source, supplied } = example;
  return (
    <section className="guitar-panel guitar-practice guitar-theory" aria-labelledby="lesson-song-title">
      <h3 id="lesson-song-title"><strong>Как это звучит в песне</strong></h3>
      <p><strong>{title}</strong></p>
      {supplied && (
        <figure className="guitar-supplied-tab" aria-label="Присланный фрагмент песни">
          <figcaption>{supplied.tab ? "Присланные табы · неполные данные" : "Табы песни пока не предоставлены"}</figcaption>
          {supplied.tab && <pre tabIndex={0} role="region" aria-label="Текст присланной табулатуры"><code>{supplied.tab}</code></pre>}
          <p className="guitar-caption">{supplied.note}</p>
          {supplied.tab && <p className="guitar-caption">Текст сохранён как прислан. Воспроизведение отключено: точный ритм неизвестен. Это не проверенная транскрипция записи.</p>}
          {supplied.source && <p className="guitar-caption"><a href={supplied.source[1]} target="_blank" rel="noreferrer">{supplied.source[0]}</a> · независимо не проверен.</p>}
        </figure>
      )}
      <p><strong>Как применить в своей музыке. </strong>{apply}</p>
      <details key={title + fragment} className="guitar-theory-detail">
        <summary>Справка о песне · привязка к тактам не проверена</summary>
        <p>Это прежние ориентиры курса, а не подтверждённый разбор присланных табов. Номера тактов могут отличаться в другой версии. Для выполнения урока достаточно учебного примера выше.</p>
        <p><a className="underline underline-offset-2" href={url} target="_blank" rel="noreferrer">{title} · Songsterr</a> — {fragment}</p>
        <p><strong>На что предлагалось обратить внимание. </strong>{listen}</p>
        {source && <p><a className="underline underline-offset-2" href={source[1]} target="_blank" rel="noreferrer">{source[0]}</a></p>}
      </details>
    </section>
  );
}

function CourseProgress({ count, status, reload }: { count: number; status: ReturnType<typeof useCourseProgress>["status"]; reload: () => void }) {
  const total = lessons.length;
  const pending = status === "loading" || status === "load-error";
  return (
    <footer className="guitar-progress" data-save-error={status === "save-error"}>
      <div className="guitar-frame guitar-progress-inner">
        <span className="guitar-icon guitar-icon--green"><Layers3 size={19} aria-hidden="true" /></span>
        <div className="guitar-progress-title"><strong>Прогресс курса</strong><small role="status">{pending ? "—" : count === total ? "Курс завершён" : `${count} из ${total} уроков`}</small></div>
        <div className="guitar-progress-meter">
          <progress aria-label="Прогресс курса" value={pending ? undefined : count} max={total} />
          <span aria-hidden="true">{pending ? "—" : `${Math.round(count / total * 100)}%`}</span>
        </div>
        <div className="guitar-storage" role="status">
          {status === "load-error" ? <>Не удалось загрузить. <button type="button" onClick={reload}>Повторить</button></> : status === "save-error" ? "Не удалось сохранить. Отметь урок ещё раз." : status === "loading" ? "Загружаем прогресс…" : status === "saving" ? "Сохраняем…" : "Сохраняется на сервере"}
        </div>
      </div>
    </footer>
  );
}

export function GuitarCourse() {
  const [active, setActive] = useState(lessons[0].id);
  const heading = useRef<HTMLHeadingElement>(null);
  const { completed, status, reload, mark } = useCourseProgress();
  const currentIndex = lessons.findIndex(lesson => lesson.id === active);
  const lesson = lessons[currentIndex];
  const moduleIndex = modules.findIndex(module => module.lessons.includes(lesson));
  const done = completed.has(active);

  const jumpToLesson = useRef(false);

  function focusHeading() {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }

  useLayoutEffect(() => {
    if (jumpToLesson.current) focusHeading();
    jumpToLesson.current = false;
  }, [active]);

  function select(id: number, jump = true) {
    if (id === active) {
      if (jump) focusHeading();
      return;
    }
    jumpToLesson.current = jump;
    setActive(id);
  }

  return (
    <div className="guitar-course" lang="ru">
      <header className="guitar-top">
        <div className="guitar-frame guitar-top-inner">
          <Link href="/guitar" className="guitar-brand"><span className="guitar-icon guitar-icon--brand"><Guitar size={20} aria-hidden="true" /></span> Гитарная мастерская</Link>
          <span className="guitar-top-label">УЧЕБНИК ПО СОЧИНЕНИЮ</span>
          <Link href="/" className="guitar-back"><ArrowLeft size={16} aria-hidden="true" /> <span>На главную</span></Link>
        </div>
      </header>
      <div className="guitar-frame guitar-layout">
        <CourseIndex active={active} completed={completed} onSelect={select} />
        <main className="guitar-main">
          <CourseHero started={completed.size > 0} onStart={() => select((lessons.find(item => !completed.has(item.id)) ?? lessons[0]).id)} />
          <article className="guitar-lesson" aria-labelledby="guitar-lesson-title">
            <div className="guitar-lesson-meta"><span className="guitar-eyebrow">МОДУЛЬ {formatNumber(moduleIndex + 1)} <span aria-hidden="true">/</span> УРОК {formatNumber(active)}</span><span className="guitar-duration"><Clock3 size={14} aria-hidden="true" />{minutesPerLesson} мин</span></div>
            <h2 id="guitar-lesson-title" ref={heading} tabIndex={-1}>{lesson.title}</h2>
            <p className="guitar-goal">{lesson.goal}</p>
            <div className="guitar-lesson-columns">
              <section className="guitar-panel guitar-theory">
                <div className="guitar-diagram-heading">
                  <span className="guitar-icon guitar-icon--green"><BookOpen size={18} aria-hidden="true" /></span>
                  <div><p className="guitar-eyebrow">ОДНА ИДЕЯ</p><h3>Теория</h3></div>
                </div>
                <p>{lesson.theory}</p>
                <details key={lesson.id} className="guitar-theory-detail">
                  <summary>Разобрать подробнее</summary>
                  <p>{lesson.theoryDetail}</p>
                </details>
                <div className="guitar-listen"><Headphones size={17} aria-hidden="true" /><div><strong>Прислушайся</strong><p>{lesson.listen}</p></div></div>
              </section>
              <LessonDiagram key={lesson.id} diagram={lesson.diagram} />
            </div>
            <LessonPractice lesson={lesson} />
            <LessonSong example={songExamples[lesson.id]} />
            {lesson.id === 7 && <FifthsCircle />}
            {modules[moduleIndex].lessons.at(-1) === lesson && (
              <ModuleQuiz key={lesson.id} title={modules[moduleIndex].title} questions={modules[moduleIndex].quiz} />
            )}
            <section className="guitar-panel guitar-practice guitar-theory" aria-labelledby="lesson-takeaway-title">
              <h3 id="lesson-takeaway-title"><strong>Главная мысль урока</strong></h3>
              <p>{lesson.takeaway}</p>
            </section>
            <div className="guitar-completion">
              <label className="guitar-complete-label">
                <input type="checkbox" checked={done} disabled={status !== "ready" && status !== "save-error"} onChange={event => { void mark(active, event.currentTarget.checked); }} />
                <span>Урок выполнен</span>
              </label>
              <div className="guitar-lesson-navigation">
                {currentIndex > 0 && <button className="guitar-button guitar-button--quiet" type="button" onClick={() => select(lessons[currentIndex - 1].id)}><ArrowLeft size={16} aria-hidden="true" /> Назад</button>}
                {currentIndex < lessons.length - 1 && <button className="guitar-button guitar-button--next" type="button" onClick={() => select(lessons[currentIndex + 1].id)}>Следующий урок <ArrowRight size={16} aria-hidden="true" /></button>}
              </div>
            </div>
          </article>
        </main>
      </div>
      <CourseProgress count={completed.size} status={status} reload={reload} />
    </div>
  );
}
