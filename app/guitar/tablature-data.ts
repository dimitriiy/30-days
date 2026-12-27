import type { ExampleStep } from "./course-data";

// Standard tuning, from string 6 (thickest) to string 1 (thinnest).
export const chordFrets = new Map([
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

// Display order is the reverse: string 1 at the top. An empty cell has no attack.
export function tabFrets(step: ExampleStep, string?: 1 | 6): readonly string[] {
  if (step.fret !== undefined && string !== undefined) {
    return Array.from({ length: 6 }, (_, index) => index + 1 === string ? String(step.fret) : "");
  }
  return chordFrets.get(step.label)?.split(" ").reverse() ?? Array<string>(6).fill("");
}

export function tabPositions(steps: readonly ExampleStep[]): readonly number[] {
  let beat = 1;
  return steps.map(step => {
    const position = beat;
    beat += step.beats ?? 1;
    return position;
  });
}

export function formatBeats(beats: number): string {
  return beats === 0.5 ? "½" : String(beats).replace(".", ",");
}

export function formatCount(position: number): string {
  return Number.isInteger(position) ? String(position) : `${Math.floor(position)} и`;
}
