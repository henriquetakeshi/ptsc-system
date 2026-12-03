import { test, expect, type Page } from '@playwright/test';
import type { Bootstrap, MeetingView } from '../src/components/types';

const title = 'Já existe uma reunião nesse horário';
async function fixture(page: Page, mode: 'hold' | 'commit' | 'submit' | 'review') {
  const admin = mode === 'review', email = 'family@example.test';
  const contact = { name: 'Responsável de Exemplo', email, phone: '+5561991234567', whatsappConsent: false };
  const student = { id: 'child-b', name: 'Segundo Exemplo', teacherId: 'teacher-b', teacherName: 'Teacher B', campus: 'Park Way' as const, session: 'TTHA' as const };
  const start = '2026-12-03T16:00:00Z', end = '2026-12-03T16:15:00Z';
  const pending: MeetingView = { id: 'pending', studentId: student.id, teacherId: student.teacherId, slotId: 'request', start, end, format: 'online', status: 'requested', revision: 1, canManage: true, onlineRequest: { id: 'request-id', status: 'pending', start, end, format: 'online', requestedAt: '2026-12-01T12:00:00Z', contact, reason: 'Precisamos conversar sobre o aluno.' } };
  const snapshot: Bootstrap = { actor: { email: admin ? 'admin@example.test' : email, role: admin ? 'admin' : 'guardian', expires: 9999999999999 }, demo: true, writesEnabled: true, serverNow: '2026-12-02T12:00:00Z', teachers: [{ id: 'teacher-b', name: 'Teacher B' }], students: [student], meetings: admin ? [pending] : [], slots: [] };
  const calls: string[] = [];
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/ptsc/bootstrap') return route.fulfill({ json: snapshot });
    if (path === '/api/ptsc/students') return route.fulfill({ json: [student] });
    if (path === '/api/ptsc/availability') return route.fulfill({ json: [...(mode === 'hold' ? [{ id: 'free', teacherId: student.teacherId, start: '2026-12-04T16:00:00Z', end: '2026-12-04T16:15:00Z', formats: ['online', 'in_person'], enabled: true, available: true, familyConflict: false }] : []), { id: 'slot', teacherId: student.teacherId, start, end, formats: ['online', 'in_person'], enabled: true, available: mode !== 'hold', familyConflict: mode === 'hold' }] });
    calls.push(path);
    if (path === '/api/ptsc/hold' && mode === 'commit') return route.fulfill({ json: { token: 'synthetic-token', acquiredAt: '2026-12-02T12:00:00Z', serverNow: '2026-12-02T12:00:00Z', expiresAt: '2026-12-02T12:05:00Z' } });
    if (path === '/api/ptsc/release-hold') return route.fulfill({ json: { ok: true } });
    if (['/api/ptsc/hold', '/api/ptsc/operate', '/api/ptsc/request-online', '/api/ptsc/review-online'].includes(path)) return route.fulfill({ status: 409, json: { error: 'FAMILY_TIME_CONFLICT' } });
    await route.abort();
  });
  await page.goto(admin ? '/admin' : '/');
  return calls;
}
async function chooseChild(page: Page) {
  await page.getByRole('combobox', { name: 'Buscar aluno' }).fill('Segundo');
  await page.getByRole('option', { name: /Segundo Exemplo/ }).click();
}
async function checkPopup(page: Page) {
  const popup = page.getByRole('dialog', { name: title, exact: true });
  await expect(popup).toBeVisible();
  await expect(popup.getByRole('alert')).toContainText('outro filho nesse horário');
  expect(await page.locator('dialog').evaluateAll(ds => new Set(ds.map(d => d.getAttribute('aria-labelledby'))).size)).toBe(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await popup.getByRole('button', { name: 'Entendi', exact: true }).click();
  await expect(popup).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(1);
}
test('selecting a conflicting sibling time opens a popup without confirming a booking', async ({ page }) => {
  const calls = await fixture(page, 'hold');
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
  await chooseChild(page);
  await page.locator('.calendar-grid button').filter({ hasText: /^3$/ }).click();
  await page.locator('.slot').click();
  await checkPopup(page);
  await expect(page.getByRole('button', { name: 'Continuar', exact: true })).toBeDisabled();
  expect(calls).toEqual(['/api/ptsc/hold']);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('a conflict discovered at confirmation clears the hold and returns to schedule choice', async ({ page }) => {
  const calls = await fixture(page, 'commit');
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
  await chooseChild(page); await page.locator('.slot').click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByLabel('Nome completo do responsável', { exact: true }).fill('Responsável de Exemplo');
  await page.getByLabel('Celular com DDD', { exact: true }).fill('61991234567');
  await page.getByRole('button', { name: 'Confirmar agendamento', exact: true }).click();
  await checkPopup(page);
  await expect(page.getByRole('button', { name: 'Continuar', exact: true })).toBeDisabled();
  expect(calls).toContain('/api/ptsc/release-hold');
  expect(calls.filter(p => p === '/api/ptsc/operate')).toHaveLength(1);
});
test('a conflicting time request shows the popup and preserves the form', async ({ page }) => {
  const calls = await fixture(page, 'submit');
  await page.getByRole('button', { name: 'Solicitar outro horário', exact: true }).click();
  await chooseChild(page);
  await page.getByLabel('Data', { exact: true }).selectOption('2026-12-03');
  await page.getByLabel('Nome completo do responsável', { exact: true }).fill('Responsável de Exemplo');
  await page.getByLabel('Celular com DDD', { exact: true }).fill('61991234567');
  await page.getByLabel('Motivo da solicitação', { exact: true }).fill('Precisamos conversar sobre o aluno.');
  await page.getByRole('button', { name: 'Enviar solicitação', exact: true }).click();
  await checkPopup(page);
  await expect(page.getByLabel('Motivo da solicitação')).toHaveValue('Precisamos conversar sobre o aluno.');
  expect(calls).toEqual(['/api/ptsc/request-online']);
});
test('administrative approval cannot bypass the popup or change a conflicting request', async ({ page }) => {
  const calls = await fixture(page, 'review');
  await page.getByRole('tab', { name: /^Solicitações/ }).click();
  await page.getByTestId('online-request').getByRole('button').click();
  await page.getByTestId('online-request-details').getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Aprovar solicitação', exact: true }).click();
  await checkPopup(page);
  await expect(page.getByTestId('online-request-details')).toContainText('Em análise');
  expect(calls).toEqual(['/api/ptsc/review-online']);
});
test('the demo browser and real API reject an overlapping sibling booking without changing meetings', async ({ page, baseURL }) => {
  const headers = { Origin: baseURL! }, email = 'familia@example.test';
  const response = await page.request.post('/api/auth/request', { headers, data: { email, area: 'guardian' } });
  const challenge = await response.json(); expect(response.status()).toBe(200);
  expect((await page.request.post('/api/auth/verify', { headers, data: { challengeId: challenge.challengeId, code: challenge.demoCode, area: 'guardian' } })).status()).toBe(200);
  const before = await (await page.request.get('/api/ptsc/bootstrap')).json();
  const first = before.meetings.find((m: MeetingView) => m.studentId === 'demo-s1' && m.status === 'active');
  expect(first).toBeTruthy();
  const available = await (await page.request.get('/api/ptsc/availability?studentId=demo-s2&format=in_person')).json();
  const conflicting = available.find((s: { start: string }) => s.start === first.start);
  expect(conflicting).toMatchObject({ familyConflict: true, available: false });
  await page.goto('/');
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
  await page.getByRole('combobox', { name: 'Buscar aluno' }).fill('Pedro');
  await page.getByRole('option', { name: /Pedro Exemplo/ }).click();
  // The calendar initially selects the first date; choose the fixture's confirmed date.
  const day = new Date(first.start).getUTCDate();
  await page.locator('.calendar-grid button:not([disabled])').filter({ hasText: new RegExp(`^${day}$`) }).click();
  const rejected = page.waitForResponse(r => r.url().endsWith('/api/ptsc/hold') && r.request().method() === 'POST');
  await page.locator('.slot[title*="outro filho"]').first().click();
  expect((await rejected).status()).toBe(409);
  await checkPopup(page);
  const direct = await page.request.post('/api/ptsc/operate', { headers, data: { operationId: crypto.randomUUID(), action: 'book', studentId: 'demo-s2', slotId: conflicting.id, format: 'in_person', contact: { name: 'Responsável de Exemplo', email, phone: '61991234567', whatsappConsent: false } } });
  expect(direct.status()).toBe(409); expect(await direct.json()).toMatchObject({ error: 'FAMILY_TIME_CONFLICT' });
  const after = await (await page.request.get('/api/ptsc/bootstrap')).json();
  expect(after.meetings).toEqual(before.meetings);
});
