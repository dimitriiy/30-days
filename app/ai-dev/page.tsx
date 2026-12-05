import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, Layers3 } from "lucide-react";
import { ChapterCard } from "./ChapterCard";
import { getChapters } from "./data";
import "./styles.css";

export const metadata: Metadata = {
  title: "AI Dev Live — учебник по 18 выступлениям",
  description: "Идеи, практические выводы и презентации докладов AI Dev Live 2026 в формате учебника.",
};

export default function AiDevPage() {
  const chapters = getChapters();
  return (
    <main lang="ru" className="ai-dev">
      <div className="ai-shell">
        <header className="ai-nav">
          <Link href="/ai-dev" className="ai-brand"><span className="ai-brand__mark">✳</span> AI / DEV <span className="ai-brand__muted">LIBRARY</span></Link>
          <a href="#chapters" className="ai-nav__link">К главам <ArrowDown size={15} aria-hidden="true" /></a>
        </header>

        <section className="ai-hero" aria-labelledby="ai-hero-title">
          <div className="ai-hero__copy">
            <p className="ai-eyebrow"><span className="ai-dot" /> AI DEV LIVE 2026 <span className="ai-hero__line" /> 2 ДНЯ · 18 ДОКЛАДОВ</p>
            <h1 id="ai-hero-title">Идеи, которые<br />стоит <em>сохранить.</em></h1>
            <p className="ai-hero__intro">Не стенограммы и не набор слайдов. Здесь каждый доклад — отдельная глава: главные мысли, подробное объяснение и оригинальная презентация рядом с текстом.</p>
            <a className="ai-hero__button" href="#chapters">Открыть главы <ArrowUpRight size={19} aria-hidden="true" /></a>
          </div>
          <div className="ai-hero__art" aria-hidden="true">
            <div className="ai-hero__orbit ai-hero__orbit--one" />
            <div className="ai-hero__orbit ai-hero__orbit--two" />
            <div className="ai-hero__glyph">A<span>✳</span>I</div>
            <span className="ai-hero__tag ai-hero__tag--top">FIELD NOTES / 2026</span>
            <span className="ai-hero__tag ai-hero__tag--bottom">READ · THINK · BUILD</span>
          </div>
        </section>

        <div className="ai-stats" aria-label="О библиотеке">
          <div><BookOpen size={19} aria-hidden="true" /><strong>18</strong><span>глав для чтения</span></div>
          <div><Layers3 size={19} aria-hidden="true" /><strong>16</strong><span>докладов с PDF + 1 веб-презентация</span></div>
          <p>Суть выступлений без разговорных повторов. Для подробностей — оригинальные слайды, запись и расшифровка.</p>
        </div>

        <section id="chapters" className="ai-library" aria-labelledby="ai-library-title">
          <div className="ai-library__heading">
            <div><p className="ai-kicker">СОДЕРЖАНИЕ / 2026</p><h2 id="ai-library-title">Выберите главу</h2></div>
            <span className="ai-library__count">01 — 18</span>
          </div>
          {[1, 2].map((day) => (
            <section className="ai-day" key={day} aria-labelledby={`ai-day-${day}`}>
              <div className="ai-day__heading"><h3 id={`ai-day-${day}`}>День 0{day}</h3><span>0{day * 9 - 8} — {day * 9}</span></div>
              <div className="ai-grid">{chapters.filter((chapter) => chapter.day === day).map((chapter) => <ChapterCard key={chapter.slug} chapter={chapter} />)}</div>
            </section>
          ))}
        </section>
        <footer className="ai-footer"><span>AI / DEV — библиотека выступлений</span><a href="https://ai-dev.live/recaps/" target="_blank" rel="noopener noreferrer">Источник: AI Dev Live <ArrowUpRight size={15} aria-hidden="true" /></a></footer>
      </div>
    </main>
  );
}
