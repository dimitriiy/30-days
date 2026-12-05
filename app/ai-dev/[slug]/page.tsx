import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, FileText, Play } from "lucide-react";
import { getChapter, getChapters, getSlideUrl, type Chapter } from "../data";
import "../styles.css";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getChapters().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const chapter = getChapter((await params).slug);
  return {
    title: chapter ? `${chapter.title} — AI Dev Live` : "Глава не найдена",
    description: chapter?.lead,
  };
}

const diagrams = [
  { file: "diagram-1.webp", width: 1400, height: 1190, alt: "Стихийное внедрение ИИ: агент на компьютере сотрудника получает доступ к почте и внутренним системам." },
  { file: "diagram-5.webp", width: 1360, height: 1080, alt: "Пример письма с инструкцией незаметно добавить внешний адрес в память агента." },
  { file: "diagram-8.webp", width: 1560, height: 870, alt: "Изолированные виртуальные машины для агентов и адаптер с правами пользователя." },
  { file: "diagram-10.webp", width: 1380, height: 800, alt: "Итоговая архитектура: изолированные сессии агентов, шлюз авторизации и мониторинг." },
];

function SlidePanel({ chapter }: { chapter: Chapter }) {
  const slides = getSlideUrl(chapter);
  if (!slides) {
    return (
      <div className="ai-slides__missing">
        <p>Презентация не опубликована.</p>
        <span>Вместо неё — схемы из рекапа доклада.</span>
        {diagrams.map((diagram) => (
          <a key={diagram.file} href={`/ai-dev/security/${diagram.file}`} target="_blank" rel="noopener noreferrer" aria-label={`Открыть схему: ${diagram.alt}`}>
            <Image src={`/ai-dev/security/${diagram.file}`} width={diagram.width} height={diagram.height} alt={diagram.alt} sizes="(max-width: 900px) 100vw, 430px" loading="lazy" />
          </a>
        ))}
      </div>
    );
  }
  return (
    <>
      <details className="ai-slides__viewer">
        <summary>
          {chapter.slides === "pdf" ? (
            <Image src={`/ai-dev/covers/${chapter.slug}.jpg`} width={960} height={540} alt={`Титульный слайд: ${chapter.title}`} sizes="(max-width: 900px) 100vw, 430px" loading="lazy" />
          ) : (
            <span className="ai-slides__web-cover" aria-hidden="true">A / I</span>
          )}
          <span className="ai-slides__expand">Смотреть слайды <ArrowDown size={16} aria-hidden="true" /></span>
        </summary>
        <div className="ai-slides__frame">
          <iframe
            src={slides}
            title={`Презентация: ${chapter.title}`}
            loading="lazy"
            sandbox={chapter.slides === "html" ? "allow-scripts" : undefined}
          />
        </div>
      </details>
      <a className="ai-slides__open" href={slides} target="_blank" rel="noopener noreferrer">Открыть презентацию отдельно <ArrowUpRight size={16} aria-hidden="true" /></a>
      {chapter.slug === "ai-review" ? <a className="ai-slides__alt" href="/ai-dev/files/ai-review.en.pdf" target="_blank" rel="noopener noreferrer">English version ↗</a> : null}
    </>
  );
}

export default async function ChapterPage({ params }: PageProps) {
  const chapter = getChapter((await params).slug);
  if (!chapter) notFound();
  const chapters = getChapters();
  const previous = chapters[chapter.number - 2];
  const next = chapters[chapter.number];

  return (
    <main lang="ru" className="ai-dev ai-dev--chapter">
      <div className="ai-shell">
        <header className="ai-nav">
          <Link href="/ai-dev" className="ai-brand"><span className="ai-brand__mark">✳</span> AI / DEV <span className="ai-brand__muted">LIBRARY</span></Link>
          <Link href="/ai-dev#chapters" className="ai-nav__link"><ArrowLeft size={15} aria-hidden="true" /> Все главы</Link>
        </header>
        <nav className="ai-crumbs" aria-label="Навигация"><Link href="/ai-dev">Библиотека</Link><span>/</span><span>Глава {String(chapter.number).padStart(2, "0")}</span></nav>

        <header className="ai-chapter-hero">
          <div className="ai-chapter-hero__copy">
            <p className="ai-eyebrow"><span className="ai-dot" /> ДЕНЬ 0{chapter.day} <span className="ai-hero__line" /> ГЛАВА {String(chapter.number).padStart(2, "0")}</p>
            <h1>{chapter.title}</h1>
            <p className="ai-chapter-hero__lead">{chapter.lead}</p>
            <div className="ai-chapter-hero__meta"><span>Автор: <strong>{chapter.author}</strong></span><span>{chapter.sections.length} разделов</span></div>
            <a href="#reading" className="ai-chapter-hero__scroll">К чтению <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <div className={`ai-chapter-hero__cover ${chapter.slides !== "pdf" ? "ai-chapter-hero__cover--abstract" : ""}`}>
            {chapter.slides === "pdf" ? <Image src={`/ai-dev/covers/${chapter.slug}.jpg`} alt={`Титульный слайд: ${chapter.title}`} width={960} height={540} sizes="(max-width: 900px) 100vw, 40vw" priority /> : <span aria-hidden="true">{chapter.slides === "html" ? "A / I" : "✳"}</span>}
            <span className="ai-chapter-hero__cover-label">AI DEV LIVE · 2026</span>
          </div>
        </header>

        <div id="reading" className="ai-reading">
          <nav className="ai-toc" aria-label="Содержание главы">
            <details open><summary>В ЭТОЙ ГЛАВЕ</summary>
              <a href="#key-points">Главное</a>
              {chapter.sections.map((section, index) => <a key={index} className={section.level === 3 ? "ai-toc__sub" : ""} href={`#section-${index}`}>{section.title}</a>)}
              <a href="#presentation">Презентация и материалы</a>
            </details>
          </nav>

          <article className="ai-article">
            <section id="key-points" className="ai-key-points">
              <p className="ai-kicker">СНАЧАЛА САМОЕ ВАЖНОЕ</p>
              <h2>Главное за минуту</h2>
              <ol>{chapter.takeaways.map((point, index) => <li key={index}><span>{String(index + 1).padStart(2, "0")}</span><p>{point}</p></li>)}</ol>
            </section>
            {chapter.intro.length > 0 ? <div className="ai-article__intro">{chapter.intro.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div> : null}
            {chapter.sections.map((section, index) => (
              <section key={index} id={`section-${index}`} className={`ai-article__section ${section.level === 3 ? "ai-article__section--sub" : ""}`}>
                <span className="ai-article__section-number">{String(index + 1).padStart(2, "0")} / {String(chapter.sections.length).padStart(2, "0")}</span>
                {section.level === 2 ? <h2>{section.title}</h2> : <h3>{section.title}</h3>}
                {section.blocks.map((block, blockIndex) => block.type === "code" ? <pre key={blockIndex}><code>{block.text}</code></pre> : <p key={blockIndex}>{block.text}</p>)}
              </section>
            ))}
            <div className="ai-source-note">Конспект подготовлен по <a href={chapter.source} target="_blank" rel="noopener noreferrer">рекапу выступления</a> и расшифровке. Формулировки и оценки принадлежат спикеру.</div>
          </article>

          <aside id="presentation" className="ai-slides" aria-label="Презентация и материалы доклада">
            <div className="ai-slides__heading"><span>МАТЕРИАЛЫ ДОКЛАДА</span><strong>{chapter.slides === "none" ? "Схемы" : "Слайды"}</strong></div>
            <SlidePanel chapter={chapter} />
            <div className="ai-slides__links">
              {chapter.video ? <a href={chapter.video} target="_blank" rel="noopener noreferrer"><Play size={16} aria-hidden="true" /> Запись выступления <ArrowUpRight size={15} aria-hidden="true" /></a> : null}
              <a href={`/ai-dev/files/transcripts/${chapter.slug}.txt`} download={`${chapter.slug}.txt`}><FileText size={16} aria-hidden="true" /> Полная расшифровка <ArrowUpRight size={15} aria-hidden="true" /></a>
              {chapter.externalSlides ? <a href={chapter.externalSlides} target="_blank" rel="noopener noreferrer">Слайды на сайте автора <ArrowUpRight size={15} aria-hidden="true" /></a> : null}
            </div>
            <p className="ai-slides__hint">Слайды — оригинальные материалы спикеров. Текст главы сокращён для чтения.</p>
          </aside>
        </div>

        <nav className="ai-next" aria-label="Другие главы">
          {previous ? <Link href={`/ai-dev/${previous.slug}`}><span>← Предыдущая глава</span><strong>{previous.title}</strong></Link> : <Link href="/ai-dev"><span>← Назад</span><strong>Все выступления</strong></Link>}
          {next ? <Link href={`/ai-dev/${next.slug}`}><span>Следующая глава →</span><strong>{next.title}</strong><ArrowRight size={18} aria-hidden="true" /></Link> : <Link href="/ai-dev"><span>К содержанию →</span><strong>Все выступления</strong><ArrowRight size={18} aria-hidden="true" /></Link>}
        </nav>
        <footer className="ai-footer"><span>AI / DEV — библиотека выступлений</span><Link href="/ai-dev">Все главы <ArrowUpRight size={15} aria-hidden="true" /></Link></footer>
      </div>
    </main>
  );
}
