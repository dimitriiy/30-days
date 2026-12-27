import { expect, test } from "@playwright/test";
import { lessons, modules } from "../app/guitar/course-data";
import { songExamples } from "../app/guitar/song-examples";

// Run against a local Next server. Progress requests never touch the shared record.
const url = `${process.env.GUITAR_TEST_URL ?? "http://127.0.0.1:8080"}/guitar`;

test.beforeEach(async ({ page }) => {
  const completed = new Set<number>();
  await page.route("**/api/guitar/progress", route => {
    if (route.request().method() === "PUT") {
      const { id, done } = route.request().postDataJSON();
      if (done) completed.add(id); else completed.delete(id);
    }
    return route.fulfill({ json: { completed: [...completed] } });
  });
  await page.goto(url);
});

test("каждый урок: раскрытие, варианты, шаги, гриф и воспроизведение", async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const diagram = page.getByRole("region", { name: "Интерактивная схема" });
  for (const lesson of lessons) {
    await expect(page.getByRole("heading", { name: lesson.title, exact: true })).toBeVisible();
    const song = page.getByRole("region", { name: "Как это звучит в песне", exact: true });
    const example = songExamples[lesson.id];
    await song.getByText("Справка о песне · привязка к тактам не проверена", { exact: true }).click();
    await expect(song.getByRole("link", { name: `${example.song[0]} · Songsterr`, exact: true })).toHaveAttribute("href", example.song[1]);
    await expect(song).toContainText(example.fragment);
    await expect(song).toContainText(example.listen);
    await expect(song).toContainText(example.apply);
    const takeaway = page.getByRole("region", { name: "Главная мысль урока", exact: true });
    await expect(takeaway).toHaveCount(1);
    await expect(takeaway.getByText(lesson.takeaway, { exact: true })).toBeVisible();
    const detail = page.getByText(lesson.theoryDetail, { exact: true });
    await expect(detail).toBeHidden();
    await page.getByText("Разобрать подробнее", { exact: true }).press("Enter");
    await expect(detail).toBeVisible();
    if (lesson.workshop) {
      await page.getByText(`Расширенный урок: ${lesson.workshop.title}`, { exact: true }).press("Enter");
      await expect(page.getByText(lesson.workshop.challenge, { exact: false }).last()).toBeVisible();
      const answer = page.getByText(lesson.workshop.answer, { exact: true });
      await expect(answer).toBeHidden();
      await page.getByText("Сверить ответ", { exact: true }).press("Enter");
      await expect(answer).toBeVisible();
    }
    for (const example of lesson.diagram.examples) {
      if (lesson.diagram.examples.length > 1) await diagram.getByRole("button", { name: example.title, exact: true }).click();
      if (example.string) {
        const board = diagram.getByRole("group", { name: `Гриф: ${example.string}-я струна` });
        for (const note of await board.getByRole("button").all()) {
          await note.press("Enter");
          await expect(note).toHaveAttribute("aria-pressed", "true");
        }
      } else {
        await expect(diagram.locator(".guitar-fretboard")).toHaveCount(0);
      }
      const steps = diagram.getByRole("group", { name: example.title, exact: true }).getByRole("button");
      await expect(steps).toHaveCount(example.steps.length);
      await expect(diagram.getByRole("figure", { name: "Табулатура упражнения" })).toHaveCount(example.steps.some(step => step.pitches?.length) ? 1 : 0);
      for (const [i, step] of example.steps.entries()) {
        await steps.nth(i).press("Enter");
        await expect(steps.nth(i)).toHaveAttribute("aria-pressed", "true");
        if (step.detail) await expect(diagram.getByText(step.detail, { exact: true })).toBeVisible();
      }
      const play = diagram.getByRole("button", { name: "Послушать пример" });
      if (example.steps.some(step => step.pitches?.length)) {
        await play.press("Enter");
        await expect(steps.first()).toHaveAttribute("aria-pressed", "true");
        await diagram.getByRole("button", { name: "Остановить" }).press("Enter");
        await expect(play).toBeVisible();
        await expect(diagram.getByRole("status")).toHaveCount(0);
      } else await expect(play).toHaveCount(0);
    }
    if (lesson !== lessons.at(-1)) await page.getByRole("button", { name: "Следующий урок" }).click();
  }
  expect(errors).toEqual([]);
});

test("подписи отличают ля на пятом ладу от аккордов Em и E", async ({ page }) => {
  const diagram = page.getByRole("region", { name: "Интерактивная схема" });
  await diagram.getByRole("button", { name: "Шаг 4: 5", exact: true }).click();
  await expect(diagram).toContainText("Струна 1, лад 5 · нота ля (A)");
  await expect(page.getByText(lessons[0].theory, { exact: true })).toContainText("ля входит в гамму ми минор, но не входит в аккорд Em");
  await page.getByRole("button", { name: /Аккорды и гармония/ }).click();
  await diagram.getByRole("button", { name: "Шаг 2: E", exact: true }).click();
  await expect(diagram).toContainText("Аккорд E · длительность в долях: 2");
  await expect(page.getByRole("region", { name: "Главная мысль урока", exact: true })).toContainText(lessons[4].takeaway);
});

test("круг переносит цепочку, не путая параллельный минор с тоникой", async ({ page }) => {
  await page.getByRole("button", { name: /Аккорды и гармония/ }).click();
  await page.getByRole("button", { name: /Четыре такта гармонии/ }).click();
  const circle = page.getByRole("region", { name: "Кварто-квинтовый круг" });
  await expect(circle.getByRole("button")).toHaveCount(12);
  await expect(circle).toContainText("C → F → G → C");
  await circle.getByRole("button", { name: "G / Em", exact: true }).press("Enter");
  await expect(circle).toContainText("G и Em: 1 ♯");
  await expect(circle).toContainText("G → C → D → G");
  await circle.getByRole("button", { name: "D♭ / B♭m", exact: true }).click();
  await expect(circle).toContainText("D♭ → G♭ → A♭ → D♭");
});

test("шесть тестов: пять ответов, объяснения, результат и повтор без изменения прогресса", async ({ page }) => {
  for (const unit of modules) {
    await page.getByRole("button", { name: new RegExp(unit.title) }).click();
    await expect(page.getByText(/^Тест по модулю/)).toHaveCount(0);
    await page.getByRole("button", { name: new RegExp(unit.lessons.at(-1)!.title) }).click();
    await page.getByText(`Тест по модулю «${unit.title}» · 5 вопросов`).press("Enter");
    await expect(page.locator("fieldset")).toHaveCount(5);
    for (const [i, [prompt, options, correct, explanation]] of unit.quiz.entries()) {
      const field = page.getByRole("group", { name: `${i + 1}. ${prompt}`, exact: true });
      await field.getByRole("button", { name: options[i ? correct : (correct + 1) % 3], exact: true }).click();
      await expect(field.getByRole("status")).toContainText(explanation);
      if (!i) await expect(field.getByRole("status")).toContainText(`Правильный ответ: ${options[correct]}`);
    }
    await expect(page.getByText("Результат: 4 из 5")).toBeVisible();
    await page.getByRole("button", { name: "Пройти заново" }).click();
    await expect(page.getByText(/Результат:/)).toHaveCount(0);
    await expect(page.locator("fieldset button:enabled")).toHaveCount(15);
    await expect(page.getByRole("checkbox", { name: "Урок выполнен" })).not.toBeChecked();
  }
});

test("плеер даёт бас на весь средний такт и сам останавливается", async ({ page }) => {
  await page.getByRole("button", { name: /Психоделический рок/ }).click();
  const events = await page.evaluateHandle(() => {
    const notes: { hz: number; start: number; duration?: number }[] = [];
    const start = OscillatorNode.prototype.start;
    const stop = OscillatorNode.prototype.stop;
    const indices = new WeakMap<OscillatorNode, number>();
    OscillatorNode.prototype.start = function (when = 0) {
      indices.set(this, notes.length);
      notes.push({ hz: this.frequency.value, start: when });
      start.call(this, when);
    };
    OscillatorNode.prototype.stop = function (when = 0) {
      const index = indices.get(this);
      if (index !== undefined && when) notes[index].duration = when - notes[index].start;
      stop.call(this, when);
    };
    return notes;
  });
  const play = page.getByRole("button", { name: "Послушать пример" });
  await play.click();
  await expect(page.getByRole("button", { name: "Остановить" })).toBeVisible();
  await expect.poll(() => events.evaluate(notes => notes.length)).toBe(11);
  const notes = await events.jsonValue();
  const bass = notes.filter(note => Math.abs(note.hz - 82.41) < 0.1);
  expect(bass).toHaveLength(3);
  for (const [i, note] of bass.entries()) {
    expect(note.start - bass[0].start).toBeCloseTo(i * note.duration!, 5);
  }
  const middleBar = notes.filter(note => note.start >= bass[1].start && note.start < bass[2].start);
  expect(middleBar).toEqual([bass[1]]);
  await expect(play).toBeVisible({ timeout: 10_000 });
});

test("на телефоне работают содержание, навигация и отметка урока", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Начать курс" }).click();
  await page.getByRole("checkbox", { name: "Урок выполнен" }).check();
  await expect(page.getByText("1 из 24 уроков")).toBeVisible();
  await page.getByRole("button", { name: "Продолжить курс" }).click();
  await expect(page.getByRole("heading", { name: lessons[1].title })).toBeVisible();
  await page.getByRole("button", { name: "Содержание курса" }).click();
  await page.getByRole("button", { name: /Основы тяжёлых риффов/ }).click();
  await page.getByRole("button", { name: /Акценты внутри 4\/4/ }).click();
  await expect(page.getByRole("navigation", { name: "Содержание курса" })).toBeHidden();
  await page.getByRole("button", { name: "Назад" }).click();
  await expect(page.getByRole("heading", { name: lessons[10].title })).toBeVisible();
});

test("табы показывают струны, длительности и следуют за плеером на телефоне", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const diagram = page.getByRole("region", { name: "Интерактивная схема" });
  const tab = diagram.getByRole("figure", { name: "Табулатура упражнения" });
  const chord = tab.getByRole("button", { name: "Шаг 1: Em", exact: true });
  await expect(chord.locator(".guitar-tab-string")).toHaveText(["0", "0", "0", "2", "2", "0"]);
  await expect(chord.locator(".guitar-tab-length")).toHaveText("4");
  await tab.getByText("Как читать эти табы", { exact: true }).press("Enter");
  await expect(tab).toContainText("первая, самая тонкая струна");
  await diagram.getByRole("button", { name: "Послушать пример" }).click();
  await expect(chord).toHaveAttribute("aria-pressed", "true");
  await expect(tab.getByRole("button", { name: "Шаг 2: 0", exact: true })).toHaveAttribute("aria-pressed", "true", { timeout: 5000 });
  await diagram.getByRole("button", { name: "Остановить" }).click();
  await expect(tab.locator('[aria-pressed="true"]')).toHaveCount(0);
  await tab.getByRole("button", { name: "Шаг 5: 3", exact: true }).press("Enter");
  await expect.poll(() => tab.locator(".guitar-tab-scroll").evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole("button", { name: "Следующий урок" }).click();
  await diagram.getByRole("button", { name: "Б · с задержкой", exact: true }).click();
  await expect(tab.locator(".guitar-tab-event .guitar-tab-count")).toHaveText(["1", "3", "3 и", "4"]);
  await expect(tab.locator(".guitar-tab-event .guitar-tab-length")).toHaveText(["2", "½", "½", "1"]);
  const note = tab.getByRole("button", { name: "Шаг 3: 5", exact: true });
  await note.press("Enter");
  await expect(note).toHaveAttribute("aria-pressed", "true");
  await expect(note.locator(".guitar-tab-string")).toHaveText(["5", "", "", "", "", ""]);
});

test("паузы и акценты видны в табах, смена урока останавливает воспроизведение", async ({ page }) => {
  await page.getByRole("button", { name: /Основы тяжёлых риффов/ }).click();
  await page.getByRole("button", { name: /Приглушение и пауза/ }).click();
  const diagram = page.getByRole("region", { name: "Интерактивная схема" });
  const tab = diagram.getByRole("figure", { name: "Табулатура упражнения" });
  await diagram.getByRole("button", { name: "Пауза в конце", exact: true }).click();
  const pause = tab.getByRole("button", { name: "Шаг 8: пауза", exact: true });
  await expect(pause).toHaveAttribute("data-rest", "true");
  await expect(pause.locator(".guitar-tab-length")).toHaveText("½");
  await expect(pause.locator(".guitar-tab-string")).toHaveText(["", "", "—", "", "", ""]);
  await diagram.getByRole("button", { name: "Послушать пример" }).click();
  await page.getByRole("button", { name: "Следующий урок" }).click();
  await expect(diagram.getByRole("button", { name: "Послушать пример" })).toBeVisible();
  await expect(tab.locator('[aria-pressed="true"]')).toHaveCount(0);
  await diagram.getByRole("button", { name: "3 + 3 + 2", exact: true }).click();
  await expect(tab.locator('[data-accent="true"] .guitar-tab-count')).toHaveText(["1", "2 и", "4"]);
});

test("присланные фрагменты показаны без выдуманного ритма, справки свёрнуты", async ({ page }) => {
  for (let id = 1; id <= 5; id++) {
    const song = page.getByRole("region", { name: "Как это звучит в песне", exact: true });
    const supplied = songExamples[id].supplied!;
    await expect(song.getByRole("link", { name: /Songsterr/ })).toBeHidden();
    const figure = song.getByRole("figure", { name: "Присланный фрагмент песни" });
    await expect(figure.getByText(supplied.note, { exact: true })).toBeVisible();
    await expect(figure.getByRole("button")).toHaveCount(0);
    if (supplied.tab) {
      await expect(figure.locator("pre")).toHaveText(supplied.tab);
      await expect(figure).toContainText("Воспроизведение отключено");
    } else {
      await expect(figure.locator("pre")).toHaveCount(0);
      await expect(figure).toContainText("Табы песни пока не предоставлены");
    }
    if (id < 5) await page.getByRole("button", { name: "Следующий урок" }).click();
  }
});
