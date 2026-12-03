import { test, expect } from '@playwright/test';
import { DEMO_STAFF_PASSWORDS } from '../src/lib/demo/staff-accounts';

test('Friday joint appointment appears for the guardian and both teachers', async ({ page, browser, baseURL }) => {
  const headers = { Origin: baseURL! };
  const request = await page.request.post('/api/auth/request', { headers, data: { email: 'outra@example.test', area: 'guardian' } });
  const challenge = await request.json(); expect(request.status()).toBe(200);
  expect((await page.request.post('/api/auth/verify', { headers, data: { challengeId: challenge.challengeId, code: challenge.demoCode, area: 'guardian' } })).status()).toBe(200);
  await page.goto('/');
  const original = page.locator('.meeting-card').filter({ hasText: 'Lucas Exemplo' });
  await original.getByRole('button', { name: 'Remarcar', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('.calendar-grid button:not([disabled])').filter({ hasText: /^4$/ }).click();
  await dialog.locator('.slot:not([disabled])').last().click();
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(dialog.locator('.review-summary').last()).toContainText('Clara Example e Oliver Example');
  await dialog.getByRole('button', { name: 'Confirmar remarcação', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Pronto. Sua agenda foi atualizada!' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Voltar aos encontros', exact: true }).click();
  await expect(original).toContainText('Clara Example e Oliver Example');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  const guardian = await (await page.request.get('/api/ptsc/bootstrap')).json();
  const joint = guardian.meetings.find((m: { studentId: string }) => m.studentId === 'demo-s3');
  expect(joint.participantTeacherIds).toEqual(['demo-t1', 'demo-t2']);
  expect(joint.deliveries.filter((d: { channel: string; recipient: string }) => d.channel === 'email' && d.recipient === 'teacher')).toHaveLength(2);
  for (const email of ['teacher.clara@example.test', 'teacher.oliver@example.test']) {
    const context = await browser.newContext({ baseURL });
    try {
      expect((await context.request.post('/api/auth/staff-login', { headers, data: { email, password: DEMO_STAFF_PASSWORDS.teacher } })).status()).toBe(200);
      const teacher = await context.newPage(); await teacher.goto('/admin');
      const row = teacher.locator('.meeting-row').filter({ hasText: 'Lucas Exemplo' });
      await expect(row).toBeVisible(); await expect(row).toContainText('Clara Example e Oliver Example');
      await row.getByRole('button').click();
      await expect(teacher.getByRole('dialog')).toContainText('Clara Example e Oliver Example');
      expect(await teacher.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      const view = await (await context.request.get('/api/ptsc/bootstrap')).json();
      const meeting = view.meetings.find((m: { id: string }) => m.id === joint.id);
      expect(meeting).not.toHaveProperty('contact'); expect(meeting).not.toHaveProperty('deliveries');
    } finally { await context.close(); }
  }
});
