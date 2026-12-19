"use client";

import { useState } from "react";
import type { Question } from "./course-data";

export function ModuleQuiz({ title, questions }: { title: string; questions: readonly Question[] }) {
  const [answers, setAnswers] = useState<Partial<Record<number, number>>>({});
  const finished = questions.every((_, index) => answers[index] !== undefined);
  const score = questions.filter((question, index) => answers[index] === question[2]).length;

  return (
    <details className="guitar-panel guitar-practice guitar-theory-detail">
      <summary>Тест по модулю «{title}» · {questions.length} вопросов</summary>
      <p>Выбери один ответ на каждый вопрос. Это самопроверка: можно идти дальше при любом результате.</p>
      {questions.map(([prompt, options, correct, explanation], index) => {
        const answer = answers[index];
        return (
          <fieldset key={prompt} className="guitar-question">
            <legend>{index + 1}. {prompt}</legend>
            <div className="guitar-variants">{options.map((option, choice) => (
              <button key={option} type="button" disabled={answer !== undefined} aria-pressed={answer === choice}
                onClick={() => setAnswers(previous => ({ ...previous, [index]: choice }))}>{option}</button>
            ))}</div>
            <div role="status">{answer !== undefined && <p><strong>{answer === correct ? "Верно." : `Правильный ответ: ${options[correct]}.`}</strong> {explanation}</p>}</div>
          </fieldset>
        );
      })}
      <div role="status">{finished && <p><strong>Результат: {score} из {questions.length}</strong></p>}</div>
      {Object.keys(answers).length > 0 && <button className="guitar-button guitar-button--quiet" type="button" onClick={() => setAnswers({})}>Пройти заново</button>}
    </details>
  );
}
