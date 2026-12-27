import assert from "node:assert/strict";
import test from "node:test";
import { lessons } from "./course-data";
import { songExamples } from "./song-examples";
import { chordFrets, formatBeats, formatCount, tabFrets, tabPositions } from "./tablature-data";

const tuning = [64, 59, 55, 50, 45, 40];

test("табы всех упражнений совпадают с высотами плеера, первая струна сверху", () => {
  for (const lesson of lessons) {
    for (const example of lesson.diagram.examples) {
      for (const step of example.steps) {
        if (!step.pitches) continue;
        const frets = tabFrets(step, example.string);
        assert.equal(frets.length, 6);
        const pitches = frets.flatMap((fret, index) => fret === "" || fret === "×" ? [] : [tuning[index] + Number(fret)]);
        assert.deepEqual(pitches.sort((a, b) => a - b), [...step.pitches].sort((a, b) => a - b), `Урок ${lesson.id}: ${step.label}`);
      }
    }
  }
  assert.deepEqual(tabFrets({ label: "0", fret: 0 }, 1), ["0", "", "", "", "", ""]);
  assert.deepEqual(tabFrets({ label: "3", fret: 3 }, 6), ["", "", "", "", "", "3"]);
  assert.deepEqual(tabFrets({ label: "C" }), ["0", "1", "0", "2", "3", "×"]);
  assert.equal(chordFrets.get("Em"), "0 2 2 0 0 0");
});

test("пауза не рисует ноты сопровождения как основную партию", () => {
  const pause = lessons[12].diagram.examples[0].steps[4];
  assert.ok(pause.backing?.pitches.length);
  assert.deepEqual(tabFrets(pause, 1), ["", "", "", "", "", ""]);
});

test("счёт учитывает восьмые, удержания и паузы без неявного размера 4/4", () => {
  assert.deepEqual(tabPositions(lessons[1].diagram.examples[1].steps), [1, 3, 3.5, 4]);
  assert.deepEqual(tabPositions(lessons[3].diagram.examples[0].steps), [1, 2, 3, 4, 5, 9, 10, 11, 12]);
  assert.deepEqual(tabPositions([{ label: "0", beats: 5 }, { label: "3" }]), [1, 6]);
  assert.equal(formatCount(3.5), "3 и");
  assert.equal(formatCount(9), "9");
  assert.equal(formatBeats(0.5), "½");
  assert.equal(formatBeats(2), "2");
});

test("предоставленные табы не дополнены отсутствующими струнами или ритмом", () => {
  assert.equal(songExamples[1].supplied?.tab,
    "4.----0---0---0---0---0----0---0---0---0---0---0-\n5.---0---0---0---0---0---0----0---0---0---0---0--\n6.-3----2---0---0---0---5----3---2---2---2---2---");
  assert.equal(songExamples[2].supplied?.tab,
    "e|-----------------------------------------------------------|\nB|-----------------------------------------------------------|\nG|-----------------------------------------------------------|\nD|------------------7---7---9---7----------------------------|\nA|-----7--7--7----------------------10---7--7---5---5--------|\nE|-----------------------------------------------------------|");
  assert.equal(songExamples[3].supplied?.tab, undefined);
  assert.equal(songExamples[4].supplied?.tab,
    "|----------10---10-------------10---10-----------|\n|----10b12------------10b12============10r(10)-8-|");
  assert.equal(songExamples[5].supplied?.tab,
    "[Bridge] A C G F\n|--7--7-x-x----5---5------7\\---5--5-x-x---3------------|");
  for (const id of [1, 2, 3, 4, 5]) assert.ok(songExamples[id].supplied?.note);
  assert.match(songExamples[5].supplied!.note, /нет Am/);
});
