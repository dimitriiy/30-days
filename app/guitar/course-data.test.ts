import assert from "node:assert/strict";
import test from "node:test";
import { fretNotes, lessons, modules, type ExampleStep } from "./course-data";
import { songExamples } from "./song-examples";

const pitchClasses = (pitches: readonly number[]) => [...new Set(pitches.map(pitch => pitch % 12))].sort((a, b) => a - b);
const duration = (steps: readonly ExampleStep[]) => steps.reduce((sum, step) => sum + (step.beats ?? 1), 0);
const lesson = (id: number) => lessons.find(item => item.id === id)!;

test("все 24 урока содержат три задания и собственную главную мысль", () => {
  assert.deepEqual(lessons.map(item => item.id), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.equal(new Set(lessons.map(item => item.takeaway)).size, 24);
  for (const item of lessons) {
    assert.equal(item.tasks.length, 3);
    assert.ok(item.tasks.every(task => task.trim().length > 0));
    assert.ok(item.takeaway.trim().length > 0, `Урок ${item.id}`);
    assert.notEqual(item.takeaway, item.result);
  }
  for (const unit of modules) {
    assert.equal(unit.quiz.length, 5);
    for (const [, options, correct, explanation] of unit.quiz) {
      assert.equal(new Set(options).size, 3);
      assert.ok(options[correct]);
      assert.ok(explanation.trim());
    }
  }
});

test("в каждом уроке есть фрагмент на Songsterr и подсказка, как использовать приём", () => {
  assert.deepEqual(Object.keys(songExamples).map(Number), lessons.map(item => item.id));
  const artists = new Set<string>();
  for (const { song: [title, url], fragment, listen, apply } of Object.values(songExamples)) {
    assert.match(url, /^https:\/\/www\.songsterr\.com\/a\/wsa\/[\w-]+-tab-s\d+$/);
    assert.match(fragment, /такт/);
    assert.ok(listen.trim());
    assert.ok(apply.trim());
    artists.add(title.split(" — ")[0]);
  }
  assert.deepEqual([...artists].sort(), ["Papa Roach", "Pink Floyd", "Red Hot Chili Peppers", "System of a Down", "The Callous Daoboys", "Tool"]);
});

test("в третьем уроке меняется только вторая нота, а вершина смещается раньше", () => {
  const [a, b] = lesson(3).diagram.examples.map(example => example.steps.map(step => step.pitches![0]));
  assert.deepEqual(a, [64, 67, 69, 67]);
  assert.deepEqual(b, [64, 71, 69, 67]);
  assert.equal(a.indexOf(Math.max(...a)), 2);
  assert.equal(b.indexOf(Math.max(...b)), 1);
});

test("ноты грифа и аудио совпадают на первой и шестой струнах", () => {
  assert.deepEqual(fretNotes, { 0: "E", 3: "G", 5: "A", 7: "B" });
  for (const item of lessons) {
    for (const example of item.diagram.examples) {
      for (const step of example.steps) {
        if (step.fret === undefined) continue;
        assert.ok(example.string === 1 || example.string === 6);
        assert.ok(step.fret in fretNotes);
        assert.equal(step.label, String(step.fret));
        assert.deepEqual(step.pitches, [(example.string === 1 ? 64 : 40) + step.fret]);
      }
    }
  }
});

test("в первом уроке аккорд Em содержит си, а мелодия — ля на пятом ладу", () => {
  const [open, home] = lesson(1).diagram.examples;
  for (const example of [open, home]) {
    assert.equal(example.steps[0].label, "Em");
    assert.deepEqual(pitchClasses(example.steps[0].pitches!), [4, 7, 11]);
    assert.equal(example.steps[0].beats, 4);
    assert.equal(example.steps[3].fret, 5);
    assert.deepEqual(example.steps[3].pitches, [69]);
  }
  assert.deepEqual(open.steps.slice(1).map(step => step.fret), [0, 3, 5, 3]);
  assert.deepEqual(home.steps.slice(1).map(step => step.fret), [0, 3, 5, 0]);
  assert.match(lesson(1).theory, /ля входит в гамму ми минор, но не входит в аккорд Em/);
});

test("аккорды и сопровождение содержат заявленные ноты", () => {
  const chords: Record<string, number[]> = {
    Em: [4, 7, 11], E: [4, 8, 11], C: [0, 4, 7], Am: [0, 4, 9],
    D: [2, 6, 9], F: [0, 5, 9], G: [2, 7, 11], Dm: [2, 5, 9],
    E5: [4, 11], G5: [2, 7], A5: [4, 9],
  };
  for (const item of lessons) {
    for (const example of item.diagram.examples) {
      for (const step of example.steps) {
        if (step.fret === undefined && step.pitches?.length) {
          assert.deepEqual(pitchClasses(step.pitches), chords[step.label], step.label);
        }
      }
    }
  }
  for (const id of [8, 14]) {
    const backing = lesson(id).diagram.examples.flatMap(example => example.steps.flatMap(step => step.backing ? [step.backing] : []));
    assert.deepEqual(backing.map(item => pitchClasses(item.pitches)), [chords.Em, chords.C]);
    assert.ok(backing.every(item => item.beats === 4));
  }
});

test("длительности аудиопримеров соответствуют счёту в заданиях", () => {
  const expected: Record<number, number[]> = {
    1: [8, 8], 2: [4, 4], 3: [4, 4], 4: [12, 12], 5: [4],
    6: [8, 8, 16], 7: [16, 16, 16], 8: [8, 8], 9: [4, 4],
    10: [4, 4], 11: [4, 4], 12: [4, 4], 13: [12], 14: [4, 4],
    15: [4, 5, 4], 17: [4, 4], 18: [4, 5], 19: [4, 4, 4],
  };
  for (const [id, totals] of Object.entries(expected)) {
    assert.deepEqual(lesson(Number(id)).diagram.examples.map(example => duration(example.steps)), totals, `Урок ${id}`);
  }
  const accents = lesson(12).diagram.examples.map(example => example.steps.flatMap((step, index) => step.accent ? [index + 1] : []));
  assert.deepEqual(accents, [[1, 5], [1, 4, 7]]);
  const pause = lesson(11).diagram.examples[1].steps.at(-1)!;
  assert.deepEqual(pause.pitches, []);
  assert.equal(pause.beats, 0.5);
});

test("пауза в мелодии не прерывает трёхтактовый бас", () => {
  const steps = lesson(13).diagram.examples[0].steps;
  let beat = 0;
  const starts: number[] = [];
  for (const step of steps) {
    if (step.backing) {
      starts.push(beat);
      assert.deepEqual(step.backing, { pitches: [40], beats: 4 });
    }
    beat += step.beats ?? 1;
  }
  assert.deepEqual(starts, [0, 4, 8]);
  assert.deepEqual(steps[4].pitches, []);
  assert.equal(steps[4].beats, 4);
});

test("карта композиции явно показывает дополнительный переход и финал", () => {
  assert.deepEqual(lesson(21).diagram.examples[0].steps.map(step => step.label), ["A", "A", "Переход", "B", "A"]);
  assert.deepEqual(lesson(22).diagram.examples[0].steps.map(step => step.label), ["A", "A′", "Переход", "B", "A", "Финал"]);
  assert.match(lesson(21).diagram.caption, /девять тактов/);
  assert.match(lesson(22).diagram.caption, /десять тактов/);
});
