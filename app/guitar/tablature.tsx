"use client";

import { useEffect, useId, useRef } from "react";
import type { ExampleStep } from "./course-data";
import { formatBeats, formatCount, tabFrets, tabPositions } from "./tablature-data";

type TablatureProps = {
  title: string;
  steps: readonly ExampleStep[];
  string?: 1 | 6;
  active: number | null;
  onSelect: (index: number) => void;
};

const strings = ["1 e", "2 B", "3 G", "4 D", "5 A", "6 E"];

export function Tablature({ title, steps, string, active, onSelect }: TablatureProps) {
  const descriptionId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const positions = tabPositions(steps);

  useEffect(() => {
    const container = viewport.current;
    const note = selected.current;
    if (!container || !note) return;
    const left = note.offsetLeft;
    const right = left + note.offsetWidth;
    if (left < container.scrollLeft + 44) container.scrollLeft = left - 44;
    else if (right > container.scrollLeft + container.clientWidth) container.scrollLeft = right - container.clientWidth;
  }, [active, steps]);

  return (
    <figure className="guitar-tab" aria-label="Табулатура упражнения">
      <figcaption className="guitar-tab-heading"><strong>Табы · {title}</strong><span>Учебный пример · стандартный строй</span></figcaption>
      <p className="guitar-caption">Счёт от начала примера — над струнами, длительность в долях — под ними.</p>
      <div className="guitar-tab-scroll" ref={viewport}>
        <div className="guitar-tab-score" role="group" aria-label={title}>
          <div className="guitar-tab-labels" aria-hidden="true">
            <span className="guitar-tab-count">Счёт</span>
            <span className="guitar-tab-symbol">TAB</span>
            {strings.map(name => <span className="guitar-tab-string-label" key={name}>{name}</span>)}
            <span className="guitar-tab-length">Доли</span>
          </div>
          {steps.map((step, index) => {
            const rest = step.pitches?.length === 0;
            const frets = tabFrets(step, string);
            const beats = step.beats ?? 1;
            const description = rest ? "Пауза в основной партии" : frets.flatMap((fret, row) => fret && fret !== "×" ? [`струна ${row + 1}, лад ${fret}`] : []).join("; ");
            return (
              <button
                className="guitar-tab-event"
                type="button"
                key={index}
                ref={active === index ? selected : undefined}
                style={{ width: Math.max(48, beats * 24) }}
                aria-pressed={active === index}
                aria-label={`Шаг ${index + 1}: ${step.label === "—" ? "пауза" : step.label}${step.accent ? ", акцент" : ""}`}
                aria-describedby={`${descriptionId}-${index}`}
                data-accent={step.accent || undefined}
                data-rest={rest || undefined}
                onClick={() => onSelect(index)}
              >
                <span className="sr-only" id={`${descriptionId}-${index}`}>{description}. Длительность в долях: {formatBeats(beats)}.</span>
                <span className="guitar-tab-count" aria-hidden="true">{formatCount(positions[index])}</span>
                <span className="guitar-tab-symbol" aria-hidden="true">{rest ? "пауза" : step.fret === undefined ? step.label : step.accent ? ">" : "·"}{step.accent && step.fret === undefined ? " >" : ""}</span>
                {frets.map((fret, row) => <span className="guitar-tab-string" key={row} aria-hidden="true">{fret && <span>{fret}</span>}{rest && row === 2 && <span className="guitar-tab-rest">—</span>}</span>)}
                <span className="guitar-tab-length" aria-hidden="true">{formatBeats(beats)}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="guitar-caption">Нажми на столбец, чтобы услышать шаг. При воспроизведении подсветка движется сама; длинные табы прокручиваются внутри карточки.</p>
      {steps.some(step => step.backing) && <p className="guitar-caption">Табы показывают основную партию. Сопровождение звучит отдельно в плеере; пауза здесь не останавливает фон.</p>}
      <details className="guitar-theory-detail">
        <summary>Как читать эти табы</summary>
        <p>Читай слева направо. Сверху — первая, самая тонкая струна, снизу — шестая, самая толстая. Цифра на линии — лад: 0 означает открытую струну. Цифры в одном столбце играются одновременно; × — эту струну не играй.</p>
        <p>Одна доля — один ровный удар пульса. ½ доли — половина промежутка между ударами, 2 доли — держи звук два счёта без новой атаки. «И» — середина между числами. Длительность читай по числу долей под столбцом, а не по расстоянию между цифрами. Счёт идёт непрерывно, без сброса на границах тактов.</p>
        <p>Пустая линия — на этой струне нет новой атаки. Столбец «пауза» — останови звук основной партии на указанное число долей. Знак &gt; обозначает акцент: сыграй сильнее, не ускоряясь. Звук плеера синтезированный: он показывает высоты и ритм, но не технику рук.</p>
      </details>
    </figure>
  );
}
