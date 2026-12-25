import { expect, test } from "@playwright/test";

const url = `${process.env.BANYA_TEST_URL ?? "http://127.0.0.1:3000"}/banya-sprites.html`;

for (const [name, destination] of [
  ["Эдик", "Солнечногорск"],
  ["Маша", "Ёлкино"],
  ["Саша", "Ёлкино"],
  ["Ярик", "Ёлкино"],
  ["Оля", "Очаково"],
  ["Аня", "Очаково"],
  ["Юля", "Говорово"],
  ["Ира", "Римский"],
  ["Гева", "Римский"],
  ["Вика", "Котельники"],
  [" Серёжа ", "Котельники"],
  ["Наташа", "Ёлкино"],
  ["", "Ёлкино"],
]) {
  test(`табличка в интро — ${name.trim() || "без имени"}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const query = name ? `?${new URLSearchParams({ name })}` : "";
    await page.goto(`${url}${query}`);
    await expect(page.locator("main")).toHaveAttribute("data-scene", "intro");
    await expect(page.locator("#intro")).toHaveAttribute("aria-label", new RegExp(destination));

    const sign = page.locator("#destination-sign");
    await expect(sign).toHaveText(destination.toUpperCase());
    const widthRatio = await sign.evaluate(element => {
      const frame = element.parentElement!.querySelector('rect[fill="none"]')!;
      return element.getBoundingClientRect().width / frame.getBoundingClientRect().width;
    });
    expect(widthRatio).toBeLessThan(0.94);
    if (!name) {
      await expect(page.getByText("Привет!", { exact: true })).toBeVisible();
    }
  });
}

test("машина останавливается и ждёт нажатия «Поехали!»", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${url}?name=маша`);

  const scene = page.locator("main");
  const start = page.getByRole("button", { name: "Поехали!" });
  await expect(scene).toHaveAttribute("data-scene", "intro");
  await expect(start).toBeHidden();
  await expect(page.getByText("Привет, Маша!")).toBeVisible();
  await expect(start).toBeVisible();

  // Wait past the old 8.8-second automatic transition.
  await page.waitForTimeout(9_000);
  await expect(scene).toHaveAttribute("data-scene", "intro");
  await start.press("Enter");
  await expect(scene).toHaveAttribute("data-scene", "banya");
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`фон сцен заполняет экран — ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const spriteResponse = page.waitForResponse("**/banya-rebus-icons.webp");
    await page.goto(`${url}?name=бонус`);
    expect((await spriteResponse).headers()["content-type"]).toContain("image/webp");

    const scene = page.locator("main");
    const backdrop = page.locator("#scene-backdrop");
    await expect(scene).toHaveAttribute("data-scene", "intro");
    await expect(backdrop.locator("svg")).toBeVisible();
    const bounds = (await backdrop.boundingBox())!;
    expect(bounds.x).toBeLessThanOrEqual(0);
    expect(bounds.y).toBeLessThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeGreaterThanOrEqual(viewport.width);
    expect(bounds.y + bounds.height).toBeGreaterThanOrEqual(viewport.height);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([viewport.width, viewport.height]);

    await page.getByRole("button", { name: "Поехали!" }).click();
    await expect(scene).toHaveAttribute("data-scene", "banya");
    await expect(backdrop.locator("svg")).toBeHidden();
    await expect(page.locator("#puzzle .icon").first()).toHaveCSS("background-image", /banya-rebus-icons\.webp/);
    await page.getByRole("textbox", { name: "Ответ" }).fill("зима");
    await page.getByRole("button", { name: "Ответить", exact: true }).click();
    await expect.poll(() => backdrop.evaluate(element => getComputedStyle(element, "::before").opacity)).toBe("1");

    const greeting = page.getByText("С наступающим!", { exact: true });
    await expect(greeting).toHaveCSS("opacity", "1");
    const fitsInCloud = await greeting.evaluate(element => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const lines = range.getClientRects();
      return lines.length === 1 && lines[0].width <= element.clientWidth * 0.9;
    });
    expect(fitsInCloud).toBe(true);
  });
}
