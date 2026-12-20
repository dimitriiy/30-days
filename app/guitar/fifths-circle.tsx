"use client";

import { useState } from "react";

// Major, relative minor, key signature, IV and V (spelled in the selected key).
const keys = [
  ["C", "Am", "без знаков", "F", "G"], ["G", "Em", "1 ♯ (фа-диез)", "C", "D"],
  ["D", "Bm", "2 ♯", "G", "A"], ["A", "F♯m", "3 ♯", "D", "E"],
  ["E", "C♯m", "4 ♯", "A", "B"], ["B", "G♯m", "5 ♯", "E", "F♯"],
  ["F♯", "D♯m", "6 ♯", "B", "C♯"], ["D♭", "B♭m", "5 ♭", "G♭", "A♭"],
  ["A♭", "Fm", "4 ♭", "D♭", "E♭"], ["E♭", "Cm", "3 ♭", "A♭", "B♭"],
  ["B♭", "Gm", "2 ♭", "E♭", "F"], ["F", "Dm", "1 ♭ (си-бемоль)", "B♭", "C"],
] as const;

export function FifthsCircle() {
  const [selected, setSelected] = useState(0);
  const [major, minor, signature, fourth, fifth] = keys[selected];

  return (
    <section className="guitar-panel guitar-practice guitar-theory" aria-labelledby="circle-title">
      <h3 id="circle-title"><strong>Кварто-квинтовый круг</strong></h3>
      <p>Начни с до (C) наверху. Шаг по часовой стрелке ведёт на чистую квинту вверх: до → соль.
        Против часовой — на чистую кварту вверх: до → фа. В каждом секторе сверху мажор, снизу его параллельный минор — тональность с теми же ключевыми знаками, но другой тоникой.
        Знаки при ключе показывают, какие ноты обычно повышены или понижены: ♯ (диез) — на полтона вверх, ♭ (бемоль) — на полтона вниз.</p>
      <div className="guitar-circle" role="group" aria-label="Выбери мажорную тональность">
        {keys.map(([name, relative], index) => {
          const angle = 2 * Math.PI * index / keys.length;
          return <button key={name} type="button" aria-label={`${name} / ${relative}`} aria-pressed={index === selected}
            style={{ left: `${50 + 41 * Math.sin(angle)}%`, top: `${50 - 41 * Math.cos(angle)}%` }}
            onClick={() => setSelected(index)}>{name}<small>{relative}</small></button>;
        })}
        <span aria-hidden="true">IV ← I → V</span>
      </div>
      <div className="guitar-step-detail" aria-live="polite">
        <strong>{major} и {minor}: {signature} при ключе.</strong>
        <p>Мажорная цепочка I–IV–V–I: {major} → {fourth} → {fifth} → {major}.</p>
      </div>
      <p>Дополнительный опыт в мажоре: сыграй аккорды C → F → G → C, по одному удару на четыре счёта.
        I–IV–V здесь номера ступеней гаммы, не лады гитары. Назови соседей соль мажора, затем выбери G на круге и сверь цепочку.
        Круг подсказывает аккорды, но не диктует их порядок.</p>
      <p>У соль мажора и ми минора одинаковый знак при ключе — фа-диез. Но в первом случае «дом» — соль, а во втором — ми.
        На стыке диезов и бемолей один лад гитары может иметь два названия: фа-диез (F♯) звучит как соль-бемоль (G♭), а до-диез (C♯) — как ре-бемоль (D♭).</p>
      <p className="guitar-caption">Способин, «Элементарная теория музыки»: диезные и бемольные тональности — §§ 70–71, с. 94–97; параллельные тональности — § 79, с. 104–105; общий круг — с. 107, пример 191.</p>
    </section>
  );
}
