import chapters from "./chapters.json";

export type Chapter = (typeof chapters)[number];

export function getChapter(slug: string): Chapter | undefined {
  return chapters.find((chapter) => chapter.slug === slug);
}

export function getChapters(): Chapter[] {
  return chapters;
}

export function getSlideUrl(chapter: Chapter): string | null {
  if (chapter.slides === "html") {
    return `/ai-dev/files/agent-setup-fall-2026/index.html`;
  }
  if (chapter.slides === "pdf") {
    return `/ai-dev/files/${chapter.slug}.pdf`;
  }
  return null;
}
