import { test, expect } from '@playwright/test';
import { DEMO_STAFF_PASSWORDS } from '../src/lib/demo/staff-accounts';

test('guardian requests an in-person time and administration approves it with its location', async ({ page, browser, baseURL }, info) => {
  const email = `physical-request-${info.project.name}@example.test`;
  const requested = await page.request.post('/api/auth/request', { headers: { Origin: baseURL! }, data: { email, area: 'guardian' } });
  const challenge = await requested.json(); expect(requested.status()).toBe(200);
  expect((await page.request.post('/api/auth/verify', { headers: { Origin: baseURL! }, data: { challengeId: challenge.challengeId, code: challenge.demoCode, area: 'guardian' } })).status()).toBe(200);
  await page.goto('/'); await page.getByRole('button', { name: 'Solicitar outro horário', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('combobox', { name: 'Buscar aluno' }).fill('Pedro');
  await dialog.getByRole('option', { name: /Pedro Exemplo/ }).click();
  await dialog.getByRole('combobox', { name: 'Modalidade', exact: true }).selectOption('in_person');
  await dialog.getByLabel('Data', { exact: true }).selectOption('2026-12-03');
  await dialog.getByLabel('Horário', { exact: true }).fill('13:00');
  await dialog.getByLabel('Nome completo do responsável').fill('Mãe de Exemplo');
  await dialog.getByLabel('Celular com DDD').fill('61991234567');
  await dialog.getByLabel('Motivo da solicitação').fill('Solicitação presencial para homologação sintética.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await dialog.getByRole('button', { name: 'Enviar solicitação', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const card = page.getByTestId('online-request'); await expect(card).toContainText('Presencial'); await expect(card).toContainText('Em análise');
  const adminContext = await browser.newContext({ baseURL }), adminPage = await adminContext.newPage();
  try {
    expect((await adminContext.request.post('/api/auth/staff-login', { headers: { Origin: baseURL! }, data: { email: 'admin@example.test', password: DEMO_STAFF_PASSWORDS.admin } })).status()).toBe(200);
    await adminPage.goto('/admin');
    await adminPage.getByRole('tab', { name: /^Solicitações/ }).click();
    await adminPage.getByTestId('online-request').filter({ hasText: 'Pedro Exemplo' }).getByRole('button').click();
    const request = adminPage.getByTestId('online-request-details');
    await expect(request).toContainText('Presencial');
    await expect(request.getByRole('button', { name: 'Aprovar solicitação', exact: true })).toBeDisabled();
    await request.getByRole('checkbox').check();
    await request.getByRole('button', { name: 'Aprovar solicitação', exact: true }).click();
    await expect(request).toContainText('Aprovada');
    await page.getByRole('button', { name: 'Atualizar', exact: true }).click();
    await expect(card).toContainText('Aprovada');
    const boot = await (await page.request.get('/api/ptsc/bootstrap')).json();
    expect(boot.meetings.find((m: { studentId: string; status: string }) => m.studentId === 'demo-s2' && m.status === 'active')).toMatchObject({ format: 'in_person', venueCampus: 'Park Way', calendarState: 'not_needed' });
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Time requests' })).toBeVisible();
    await expect(card).toContainText('In person');
    // Release the synthetic booking so later scenarios can use the same demo student.
    const meeting = boot.meetings.find((m: { studentId: string; status: string }) => m.studentId === 'demo-s2' && m.status === 'active');
    expect((await page.request.post('/api/ptsc/operate', { headers: { Origin: baseURL! }, data: { operationId: crypto.randomUUID(), action: 'cancel', studentId: meeting.studentId, meetingId: meeting.id, expectedRevision: meeting.revision, format: meeting.format, contact: meeting.contact, reason: 'Fim do teste demonstrativo' } })).status()).toBe(200);
  } finally { await adminContext.close(); }
});
