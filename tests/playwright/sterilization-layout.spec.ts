import { expect, test } from "@playwright/test";

for (const template of ["adult-hygiene-2021", "adult-hygiene-2026", "adolescent-hygiene", "adolescent-hygiene-2026", "child-recare-exam-hygiene-notes"]) {
  test(`${template} pairs sterilization controls on desktop and mobile`, async ({ page }, testInfo) => {
    await page.goto(`/templates/clinic/${template}/interactive`);
    const indicator = page.getByRole("checkbox", { name: "Class 5 indicators checked", exact: true });
    const codes = page.getByRole("textbox", { name: /sterilization codes/i });
    const ppe = page.getByRole("checkbox", { name: /PPE/ });
    const hve = page.getByRole("checkbox", { name: /HVE used/ });

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const modes = template.endsWith("2026") ? ["Detailed", "Rapid Entry"] : [null];
      for (const mode of modes) {
        if (mode) await page.getByRole("radio", { name: mode, exact: true }).check();
        if (mode === "Rapid Entry") await expect(page.getByTestId("rapid-entry")).toBeVisible();
        await expect(indicator).toBeVisible();
        const [first, input, third, fourth] = await Promise.all(
          [indicator, codes, ppe, hve].map((control) => control.locator("xpath=..").boundingBox()),
        );
        if (!first || !input || !third || !fourth) throw new Error("Missing sterilization control");
        expect(first.x + first.width).toBeLessThan(input.x);
        expect(first.y + first.height).toBeGreaterThanOrEqual(input.y);
        expect(first.y).toBeLessThan(input.y + input.height);
        expect(Math.abs(third.y - fourth.y)).toBeLessThan(2);
        expect(third.y).toBeGreaterThan(input.y + input.height);
        expect(third.x + third.width).toBeLessThan(fourth.x);
        expect(input.x + input.width).toBeLessThanOrEqual(width);
      }
      if (template === "adult-hygiene-2021" || template === "child-recare-exam-hygiene-notes") {
        const controls = indicator.locator("xpath=ancestor::div[2]");
        await controls.screenshot({ path: testInfo.outputPath(`sterilization-${width}.png`) });
      }
    }
  });
}
