import { expect, test, type Page } from '@playwright/test';

export async function checkLayout(page: Page, checkpoint: string, screenshot = false) {
  await page.evaluate(() => document.fonts.ready);
  const problems = await page.evaluate(() => {
    const issues: string[] = [];
    const viewport = window.innerWidth;
    if (document.documentElement.scrollWidth > viewport + 1) issues.push(`page width ${document.documentElement.scrollWidth} > ${viewport}`);
    for (const element of document.querySelectorAll<HTMLElement>('.header, .login-card, .conversation-strip, .meeting-card, .filters, dialog[open], .calendar, .slots, .wizard-actions')) {
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      if (box.left < -1 || box.right > viewport + 1) issues.push(`${element.className}: horizontal bounds ${box.left}..${box.right}`);
      if (element.scrollWidth > element.clientWidth + 1) issues.push(`${element.className}: internal width ${element.scrollWidth} > ${element.clientWidth}`);
    }
    for (const button of document.querySelectorAll<HTMLElement>('.button, .format-option, .slot')) {
      if (!button.getBoundingClientRect().width) continue;
      if (button.scrollWidth > button.clientWidth + 1) issues.push(`button '${button.textContent?.trim()}': clipped content ${button.scrollWidth} > ${button.clientWidth}`);
    }
    for (const input of document.querySelectorAll<HTMLElement>('.filters input[type="date"]')) {
      if (input.getBoundingClientRect().width < 160) issues.push('date filter is too narrow to display a complete date and its picker');
    }
    return issues;
  });
  expect(problems, `${test.info().project.name} · ${checkpoint}`).toEqual([]);
  const dialog = page.locator('dialog[open]');
  if (await dialog.count()) {
    const bounds = await dialog.boundingBox();
    expect(bounds!.y, `${checkpoint}: dialog top`).toBeGreaterThanOrEqual(-1);
    expect(bounds!.y + bounds!.height, `${checkpoint}: dialog bottom`).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
  }
  if (screenshot && test.info().project.metadata.responsive) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: test.info().outputPath(`${checkpoint}.png`), fullPage: true, scale: 'css', animations: 'disabled' });
  }
}
