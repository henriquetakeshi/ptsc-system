import { test, expect } from '@playwright/test';
import { DEMO_STAFF_PASSWORDS } from '../src/lib/demo/staff-accounts';

test('administration books for a guardian without OTP while preserving ownership and existing-contact verification', async ({ page, baseURL }, info) => {
  const verificationCalls: string[] = [];
  page.on('request', request => {
    if (/\/api\/auth\/(request|contact-request|contact-verify)$/.test(new URL(request.url()).pathname)) verificationCalls.push(request.url());
  });
  const headers = { Origin: baseURL! };
  expect((await page.request.post('/api/auth/staff-login', { headers, data: { email: 'admin@example.test', password: DEMO_STAFF_PASSWORDS.admin } })).status()).toBe(200);
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('combobox', { name: 'Buscar aluno' }).fill('Pedro');
  await dialog.getByRole('option', { name: /Pedro Exemplo/ }).click();
  await dialog.locator('.calendar-grid button:not([disabled])').last().click();
  await dialog.locator('.slot:not([disabled])').last().click();
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  const guardianEmail = `admin-booked-${info.project.name}@example.test`;
  await dialog.getByLabel('Nome completo do responsável', { exact: true }).fill('Responsável de Exemplo');
  await dialog.getByLabel('E-mail', { exact: true }).fill(guardianEmail);
  await dialog.getByLabel('Celular com DDD', { exact: true }).fill('61991234567');
  await expect(dialog.getByText(/A administração confirma o vínculo ao agendar/)).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Verificar novo e-mail', exact: true })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Confirmar agendamento', exact: true })).toBeEnabled();
  const saved = page.waitForResponse(response => response.url().endsWith('/api/ptsc/operate') && response.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Confirmar agendamento', exact: true }).click();
  const response = await saved;
  expect(response.status()).toBe(200);
  expect(response.request().postDataJSON()).not.toHaveProperty('contactProof');
  await expect(dialog.getByRole('heading', { name: 'Pronto. Sua agenda foi atualizada!' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Voltar aos encontros', exact: true }).click();
  const snapshot = await (await page.request.get('/api/ptsc/bootstrap')).json();
  const meeting = snapshot.meetings.find((row: { studentId: string; status: string }) => row.studentId === 'demo-s2' && row.status === 'active');
  expect(meeting).toMatchObject({ ownerEmail: guardianEmail, contact: { email: guardianEmail } });
  expect(meeting.history.at(-1)).toMatchObject({ actor: 'admin@example.test', actorRole: 'admin', action: 'book' });
  expect(meeting.deliveries.some((delivery: { channel: string; recipient: string }) => delivery.channel === 'email' && delivery.recipient === 'guardian')).toBe(true);
  expect(verificationCalls).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  // The exemption only covers creation; changing a persisted contact still requires proof.
  await page.locator('.meeting-row').filter({ hasText: 'Pedro Exemplo' }).getByRole('button').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('dialog').getByLabel('E-mail', { exact: true }).fill('changed-contact@example.test');
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Verificar novo e-mail', exact: true })).toBeVisible();
  expect(verificationCalls).toEqual([]);
  // Leave the demo student free for other isolated booking scenarios in this run.
  await page.keyboard.press('Escape');
  expect((await page.request.post('/api/ptsc/operate', { headers, data: { operationId: crypto.randomUUID(), action: 'cancel', studentId: meeting.studentId, meetingId: meeting.id, expectedRevision: meeting.revision, format: meeting.format, contact: meeting.contact } })).status()).toBe(200);
});
