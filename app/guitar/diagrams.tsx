"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Play, Square, Volume2 } from "lucide-react";
import { fretNotes, type Diagram, type ExampleStep } from "./course-data";

const beatSeconds = 0.62;

function useExampleAudio() {
  const context = useRef<AudioContext | null>(null);
  const playback = useRef<{ stop: () => void } | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  function stop(): void {
    playback.current?.stop();
    playback.current = null;
  }

  useEffect(
    () => () => {
      playback.current?.stop();
      playback.current = null;
      if (context.current) void context.current.close().catch(() => undefined);
      context.current = null;
    },
    [],
  );

  async function play(
    steps: readonly ExampleStep[],
    onStep: (index: number) => void,
    onEnd: () => void,
  ): Promise<void> {
    stop();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let output: GainNode | undefined;
    const sources: OscillatorNode[] = [];
    const run = {
      stop: () => {
        timers.forEach(clearTimeout);
        sources.forEach((source) => source.stop());
        output?.disconnect();
      },
    };
    playback.current = run;
    try {
      const audio = (context.current ??= new AudioContext());
      await audio.resume();
      if (playback.current !== run) return;
      setUnavailable(false);
      output = audio.createGain();
      const destination = output;
      destination.connect(audio.destination);
      let offset = 0;
      const start = audio.currentTime + 0.025;
      function sound(
        pitches: readonly number[],
        time: number,
        duration: number,
        level: number,
      ) {
        for (const pitch of pitches) {
          const oscillator = audio.createOscillator();
          const envelope = audio.createGain();
          oscillator.type = "triangle";
          oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
          envelope.gain.setValueAtTime(0.001, time);
          envelope.gain.exponentialRampToValueAtTime(
            level / Math.sqrt(pitches.length),
            time + 0.018,
          );
          envelope.gain.exponentialRampToValueAtTime(
            0.001,
            time + duration * 0.96,
          );
          oscillator.connect(envelope).connect(destination);
          oscillator.start(time);
          sources.push(oscillator);
          oscillator.stop(time + duration);
        }
      }

      for (const [index, step] of steps.entries()) {
        const duration = (step.beats ?? 1) * beatSeconds;
        timers.push(setTimeout(() => onStep(index), (offset + 0.025) * 1000));
        const time = start + offset;
        sound(step.pitches ?? [], time, duration, step.accent ? 0.22 : 0.12);
        if (step.backing)
          sound(
            step.backing.pitches,
            time,
            step.backing.beats * beatSeconds,
            0.1,
          );
        offset += duration;
      }
      timers.push(
        setTimeout(
          () => {
            stop();
            onEnd();
          },
          (offset + 0.04) * 1000,
        ),
      );
    } catch {
      if (playback.current !== run) return;
      stop();
      setUnavailable(true);
      onEnd();
    }
  }

  return { play, stop, unavailable };
}

// Standard tuning, from the thickest string (6) to the thinnest (1).
const chordFrets = new Map([
  ["Em", "0 2 2 0 0 0"],
  ["E", "0 2 2 1 0 0"],
  ["C", "× 3 2 0 1 0"],
  ["F", "× × 3 2 1 1"],
  ["G", "3 2 0 0 0 3"],
  ["Dm", "× × 0 2 3 1"],
  ["Am", "× 0 2 2 1 0"],
  ["D", "× × 0 2 3 2"],
  ["E5", "0 2 × × × ×"],
  ["G5", "3 5 × × × ×"],
  ["A5", "5 7 × × × ×"],
]);
const noteNames = { E: "ми", G: "соль", A: "ля", B: "си" } as const;

const stringNames = ["e", "B", "G", "D", "A", "E"];
const frets = [0, 1, 2, 3, 4, 5, 6, 7] as const;

function Fretboard({
  string,
  selected,
  onNote,
}: {
  string: 1 | 6;
  selected?: number;
  onNote: (fret: number) => void;
}) {
  return (
    <div
      className="guitar-fretboard"
      role="group"
      aria-label={`Гриф: ${string}-я струна`}
    >
      <span className="guitar-fret-label">Лад</span>
      {frets.map((fret) => (
        <span className="guitar-fret-label" key={fret}>
          {fret}
        </span>
      ))}
      {stringNames.map((name, row) => (
        <div className="guitar-fret-row" key={name}>
          <span
            className={`guitar-string-name ${row + 1 === string ? "is-current" : ""}`}
            aria-hidden="true"
          >
            {name}
          </span>
          {frets.map((fret) => {
            const note =
              row + 1 === string && fretNotes[fret as keyof typeof fretNotes];
            return (
              <div className="guitar-fret" key={fret}>
                {note && (
                  <button
                    type="button"
                    className={`guitar-note ${fret === 0 ? "is-root" : ""}`}
                    aria-pressed={selected === fret}
                    aria-label={`${note} (${noteNames[note]}), ${string}-я струна, лад ${fret}`}
                    onClick={() => onNote(fret)}
                  >
                    {note}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function LessonDiagram({ diagram }: { diagram: Diagram }) {
  const [variant, setVariant] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [pickedFret, setPickedFret] = useState<number>();
  const [playing, setPlaying] = useState(false);
  const audio = useExampleAudio();
  const example = diagram.examples[variant];
  const hasAudio = example.steps.some((step) => step.pitches?.length);
  const step = example.steps[active ?? 0];
  const detail = step.detail;
  const string = example.string;
  const fingering =
    pickedFret === undefined ? chordFrets.get(step.label) : undefined;

  function choose(index: number) {
    audio.stop();
    setPlaying(false);
    setActive(null);
    setPickedFret(undefined);
    setVariant(index);
  }

  function select(index: number) {
    const step = example.steps[index];
    audio.stop();
    setPlaying(false);
    setPickedFret(undefined);
    setActive(index);
    if (step.pitches?.length || step.backing)
      void audio.play(
        [step],
        () => {},
        () => {},
      );
  }

  function playExample() {
    if (playing) {
      audio.stop();
      setPlaying(false);
      setActive(null);
      return;
    }
    setPickedFret(undefined);
    setActive(null);
    setPlaying(true);
    void audio.play(example.steps, setActive, () => {
      setPlaying(false);
      setActive(null);
    });
  }

  return (
    <section
      className="guitar-panel guitar-diagram"
      aria-label="Интерактивная схема"
    >
      <div className="guitar-diagram-heading">
        <span className="guitar-icon guitar-icon--lavender">
          <AudioLines size={18} aria-hidden="true" />
        </span>
        <div>
          <p className="guitar-eyebrow">РАЗБОР ПРИМЕРА</p>
          <h3>{string ? "Интерактивный гриф" : "Музыкальная схема"}</h3>
        </div>
      </div>
      {diagram.examples.length > 1 && (
        <div
          className="guitar-variants"
          role="group"
          aria-label="Вариант примера"
        >
          {diagram.examples.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={index === variant}
              onClick={() => choose(index)}
            >
              {item.title}
            </button>
          ))}
        </div>
      )}
      {string && (
        <Fretboard
          string={string}
          selected={
            pickedFret ??
            (active === null ? undefined : example.steps[active].fret)
          }
          onNote={(fret) => {
            setPlaying(false);
            setActive(null);
            setPickedFret(fret);
            void audio.play(
              [
                {
                  label: String(fret),
                  pitches: [(string === 1 ? 64 : 40) + fret],
                },
              ],
              () => {},
              () => {},
            );
          }}
        />
      )}
      <div
        className="guitar-example-steps"
        role="group"
        aria-label={example.title}
      >
        {example.steps.map((step, index) => (
          <button
            type="button"
            key={index}
            aria-pressed={
              active === index || (!hasAudio && active === null && index === 0)
            }
            aria-label={
              hasAudio
                ? `Шаг ${index + 1}: ${step.label === "—" ? "пауза" : step.label}${step.accent ? ", акцент" : ""}`
                : step.label
            }
            className={step.accent ? "is-accent" : undefined}
            onClick={() => select(index)}
          >
            {step.label}
          </button>
        ))}
      </div>
      {hasAudio && (active !== null || fingering) && (
        <p className="guitar-step-detail">
          {step.fret !== undefined
            ? `Струна ${string}, лад ${step.fret} · нота ${noteNames[fretNotes[step.fret as keyof typeof fretNotes]]} (${fretNotes[step.fret as keyof typeof fretNotes]})`
            : step.label === "—"
              ? step.backing
                ? "Пауза в мелодии · бас звучит"
                : "Пауза"
              : fingering ? `Аккорд ${step.label}` : step.label}
          {" · длительность в долях: "}
          {step.beats ?? 1}
          {step.accent ? " · акцент" : ""}
          {fingering && (
            <>
              <br />
              Лады от толстой струны к тонкой: {fingering}. 0 — открытая струна,
              × — не играй.
            </>
          )}
        </p>
      )}
      {pickedFret !== undefined && string && (
        <p className="guitar-step-detail">
          Струна {string}, лад {pickedFret}:{" "}
          {noteNames[fretNotes[pickedFret as keyof typeof fretNotes]]}.
        </p>
      )}
      {detail && (
        <p className="guitar-step-detail" aria-live="polite">
          {detail}
        </p>
      )}
      <p className="guitar-caption">{diagram.caption}</p>
      {string && (
        <p className="guitar-diagram-hint">
          <Volume2 size={14} aria-hidden="true" /> Нажми на ноту на грифе, чтобы
          её услышать.
        </p>
      )}
      {hasAudio && (
        <button className="guitar-play" type="button" onClick={playExample}>
          {playing ? (
            <Square size={15} aria-hidden="true" />
          ) : (
            <Play size={15} aria-hidden="true" />
          )}
          {playing ? "Остановить" : "Послушать пример"}
        </button>
      )}
      {audio.unavailable && (
        <p className="guitar-caption" role="status">
          Звук недоступен. Схему можно сыграть самостоятельно.
        </p>
      )}
    </section>
  );
}
