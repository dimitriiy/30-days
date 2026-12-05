import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Chapter } from "./data";

export function ChapterCard({ chapter }: { chapter: Chapter }) {
  return (
    <Link className="ai-card" href={`/ai-dev/${chapter.slug}`}>
      <div className={`ai-card__visual ${chapter.slides !== "pdf" ? "ai-card__visual--abstract" : ""}`}>
        {chapter.slides === "pdf" ? (
          <Image
            src={`/ai-dev/covers/${chapter.slug}.jpg`}
            alt={`Титульный слайд доклада «${chapter.title}»`}
            width={960}
            height={540}
            sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw"
            loading="lazy"
          />
        ) : (
          <span aria-hidden="true">{chapter.slides === "html" ? "A / I" : "01 — 18"}</span>
        )}
        <span className="ai-card__number">{String(chapter.number).padStart(2, "0")}</span>
      </div>
      <div className="ai-card__body">
        <p className="ai-kicker">День {chapter.day} <span>·</span> {chapter.author}</p>
        <h3>{chapter.title}</h3>
        <p className="ai-card__description">{chapter.lead}</p>
        <span className="ai-card__link">Читать главу <ArrowUpRight size={17} aria-hidden="true" /></span>
      </div>
    </Link>
  );
}
