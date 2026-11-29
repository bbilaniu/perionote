import { expect, test } from "@playwright/test";

for (const [template, prefix] of [
  ["adult-hygiene-2021", "adult-hygiene"],
  ["adolescent-hygiene", "adolescent-hygiene"],
]) {
  test(`${template} restores selected shortcuts and includes only documented findings`, async ({ page }, testInfo) => {
    await page.goto(`/templates/clinic/${template}/interactive`);
    const check = (name: string | RegExp) => page.getByRole("checkbox", { name, exact: typeof name === "string" });
    const preview = page.locator(`#${prefix}-summary`);
    await page.locator(`#${prefix}-patient-id`).fill("SYNTHETIC-SHORTCUTS");
    const hve = check("HVE used for all aerosol-producing procedures");
    await expect(hve).not.toBeChecked();
    await hve.check();
    await page.locator(`#${prefix}-calculus-choice`).click();
    const calculus = page.getByRole("dialog", { name: "Calculus options" });
    await calculus.getByText("None", { exact: true }).click();
    await calculus.getByRole("button", { name: "Done" }).click();
    await check("Localized banding on mandibular anterior teeth").check();
    await expect(preview).not.toHaveValue(/Calculus: None/);
    await page.locator("section > header + label")
      .getByRole("checkbox", { name: /Patient presents with potential for enhanced knowledge/ }).check();
    await check(/Discussed and demonstrated interproximal brush/).check();
    await check(/Patient will start using interdental brushes/).check();
    const flossingGoal = check(/Patient will start flossing at least/);
    await flossingGoal.check();
    await expect(preview).toHaveValue(/Patient will start flossing at least 1-2 times a week/);
    await check("Emergency exam").check();
    await page.locator("#adult-hygiene-periodontal-diagnosis").click();
    await page.getByRole("option", { name: "Periodontitis / history of periodontitis", exact: true }).click();
    const status = page.getByRole("group", { name: "Current periodontal status", exact: true });
    await status.getByRole("radio", { name: "Active", exact: true }).check();
    await status.getByRole("radio", { name: "Stable", exact: true }).check();
    await expect(status.getByRole("radio", { name: "Active", exact: true })).not.toBeChecked();
    await check("Include rationale in note").check();
    await page.getByLabel("Teeth lost due to periodontitis", { exact: true }).fill("0");
    if (template === "adult-hygiene-2021") {
      await check("Drinking tea often").check();
      await check("Crowding").check();
      await expect(preview).toHaveValue(/Additional caries factors \(unscored\): Crowding\./);
    } else {
      await expect(page.getByRole("group", { name: "Additional caries factors (unscored)" })).toHaveCount(0);
      await expect(check("Drinking tea often")).toHaveCount(0);
    }
    await expect(preview).toHaveValue(/Periodontal diagnosis and status: Stable PERIODONTITIS\.[\s\S]*Periodontal rationale: 0 teeth lost due to periodontitis\./);
    await expect(preview).toHaveValue(/Localized banding on mandibular anterior teeth/);
    await expect(preview).toHaveValue(/Discussed and demonstrated interproximal brush/);
    await expect(preview).toHaveValue(/Treatment completed today: Emergency exam/);
    await expect(preview).toHaveValue(/HVE was used for all aerosol-producing procedures/);
    await status.screenshot({ path: testInfo.outputPath("current-periodontal-status.png") });
    await page.reload();
    await expect(flossingGoal).toBeChecked();
    await expect(hve).toBeChecked();
    await expect(check("Emergency exam")).toBeChecked();
    await expect(page.getByLabel("Teeth lost due to periodontitis", { exact: true })).toHaveValue("0");
    await check("Include rationale in note").uncheck();
    await expect(preview).not.toHaveValue(/Periodontal rationale:/);
  });
}
