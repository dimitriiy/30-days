import { expect, test } from "@playwright/test";

const url = `${process.env.BANYA_TEST_URL ?? "http://127.0.0.1:3000"}/banya-sprites.html`;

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
