import { test, expect } from '@playwright/test';

test('closed booking still allows private student lookup and times, without requesting holds or writes', async ({ page, baseURL }) => {
  const changes: string[] = [];
  page.on('request', request => { if (/\/api\/ptsc\/(hold|operate|request-online|review-online|release-hold)$/.test(new URL(request.url()).pathname)) changes.push(request.url()); });
  await page.route('**/api/ptsc/bootstrap', async route => {
    const response = await route.fetch(), data = await response.json();
    await route.fulfill({ response, json: { ...data, ...(data.actor ? { writesEnabled: false } : {}) } });
  });
  const email = `consultation-${test.info().project.name}@example.test`;
  const requested = await page.request.post('/api/auth/request', { headers: { Origin: baseURL! }, data: { email, area: 'guardian' } });
  expect(requested.status()).toBe(200);
  const challenge = await requested.json();
  const verified = await page.request.post('/api/auth/verify', { headers: { Origin: baseURL! }, data: { challengeId: challenge.challengeId, code: challenge.demoCode, area: 'guardian' } });
  expect(verified.status()).toBe(200);
  await page.goto('/');
  await page.getByRole('button', { name: 'Consultar alunos e horários', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Esta consulta não reserva horários.');
  await dialog.getByLabel('Buscar aluno', { exact: true }).fill('Pedro Exemplo');
  await dialog.getByRole('option', { name: /Pedro Exemplo/ }).click();
  await expect(dialog.locator('.slot-consultation').first()).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Continuar', exact: true })).toBeDisabled();
  await expect(dialog.locator('button.slot')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Online', exact: true }).click();
  await expect(dialog.locator('.slot-consultation').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  expect(changes).toEqual([]);
});
