import { dayNumber, habitDay, progress, type Habit, type ReadingDose } from "./domain";

export function morningNotification(text: string, firstName?: string): string {
  const name = firstName?.trim().replace(/\s+/g, " ");
  const greeting = name ? `Доброе утро, ${name}!` : "Доброе утро!";
  return `🌅 Утренний настрой\n\n${greeting}\n\n${text}`;
}

export function quoteNotification(text: string): string {
  return `💭 Мысль дня\n\n${text}`;
}

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function readingDose(dose: ReadingDose, day: number, total: number): string {
  const range = dose.from === dose.to ? `§${dose.from}` : `§${dose.from}–${dose.to}`;
  return `📖 «Наедине с собой»\nКнига ${ROMAN_NUMERALS[dose.book - 1]}, ${range} · доза ${day}/${total}\n\n${dose.text}`;
}

export function readingFinale(total: number): string {
  return `🏛 «Наедине с собой» дочитана!\n\nВсе ${total} доз пройдены. Стоик в тебе окреп — можно перечитать заново.`;
}

export function splitLongMessage(text: string, limit = 3900): string[] {
  if (text.length <= limit) return [text];
  const parts: string[] = [];
  let current = "";
  for (const sentence of text.split(/(?<=[.!?…»])\s+/)) {
    if (current && current.length + sentence.length + 1 > limit) {
      parts.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) parts.push(current);
  return parts;
}

export function habitReminder(habit: Habit): string {
  return `🔔 Привычка на сегодня\n\n${habit.title}`;
}

export function habitCheck(habit: Habit): string {
  return `✅ Время отметить привычку\n\n${habit.title}\n\nУдалось выполнить её сегодня?`;
}

export function habitResult(habit: Habit, date: string, done: boolean): string {
  return `${done ? "☑️ Выполнено" : "❌ Не выполнено"}\n\n${habit.title}\n📅 ${date}\n\nОтвет можно изменить кнопкой ниже.`;
}

export function habitProgress(habit: Habit, date: string): string {
  const stats = progress(habit, date);
  const day = habitDay(habit, date);
  const status = day < 1 ? `Начнётся ${habit.startDate}` : day > 30 ? "30 дней завершены" : `День ${day} из 30`;
  const icons = Array.from({ length: 30 }, (_, index) => {
    const itemDate = new Date((dayNumber(habit.startDate) + index) * 86_400_000).toISOString().slice(0, 10);
    if (habit.results[itemDate] === true) return "🟩";
    if (habit.results[itemDate] === false) return "❌";
    return "⬜";
  });
  const rows = [0, 1, 2, 3].map((week) => `Нед ${week + 1}  ${icons.slice(week * 7, week * 7 + 7).join(" ")}`);
  rows.push(`Доп.   ${icons.slice(28).join(" ")}`);
  const filled = Math.ceil(stats.done / 3);
  const bar = "🟩".repeat(filled) + "⬜".repeat(10 - filled);
  return [
    "📊 Прогресс привычки",
    `🎯 ${habit.title}`,
    `📅 ${status}`,
    "",
    ...rows,
    "",
    `${bar} ${Math.round(stats.done / 30 * 100)}%`,
    "",
    `🟩 Выполнено: ${stats.done}  ·  ❌ Не выполнено: ${stats.missed}  ·  ⬜ Без ответа: ${stats.unanswered}`,
    "",
    `🔔 Напоминание: ${habit.reminderTime}  ·  📝 Отметка: ${habit.checkTime}`,
  ].join("\n");
}
