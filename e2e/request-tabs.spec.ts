import { test, expect, type Page } from '@playwright/test';
import type { Bootstrap, MeetingView } from '../src/components/types';

async function fixture(page: Page, role: 'admin' | 'teacher' | 'guardian') {
  const contact = { name: 'Responsável de Exemplo', email: 'responsavel@example.test', phone: '+5561991234567', whatsappConsent: false };
  const row = (id: string, teacherId: string, end: string, status: MeetingView['status'] = 'active'): MeetingView => ({ id, studentId: id, teacherId, start: '2026-12-02T12:00:00Z', end, format: 'in_person', campus: 'Park Way', revision: 1, slotId: id, status, canManage: role === 'admin' });
  const meetings = [row('next-a', 'teacher-a', '2026-12-02T12:15:00Z'), row('next-b', 'teacher-b', '2026-12-02T13:15:00Z'), row('joint', 'teacher-a', '2026-12-02T14:15:00Z'), row('past-a', 'teacher-a', '2026-12-01T12:15:00Z'), row('past-b', 'teacher-b', '2026-12-01T13:15:00Z'), row('request-a', 'teacher-a', '2026-12-03T12:15:00Z', 'requested'), row('request-b', 'teacher-b', '2026-12-03T13:15:00Z', 'requested')];
  meetings[2].participantTeacherIds = ['teacher-a', 'teacher-b'];
  meetings[2].participantTeacherNames = ['Clara Example', 'Oliver Example'];
  for (const m of meetings.filter(m => m.status === 'requested')) m.onlineRequest = { id: `request-${m.id}`, status: 'pending', start: '2026-12-03T16:00:00Z', end: '2026-12-03T16:15:00Z', format: 'in_person', venueCampus: 'Park Way', reason: 'Precisamos de um horário presencial alternativo para conversar sobre o acompanhamento do aluno.', requestedAt: '2026-12-01T12:00:00Z', contact };
  const snapshot: Bootstrap = { actor: { email: `${role}@example.test`, role, expires: 9999999999999, ...(role === 'teacher' ? { teacherId: 'teacher-a' } : {}) }, demo: true, writesEnabled: true, serverNow: '2026-12-01T16:00:00Z', teachers: [{ id: 'teacher-a', name: 'Clara Example' }, { id: 'teacher-b', name: 'Oliver Example' }], students: meetings.map(m => ({ id: m.id, name: `Aluno ${m.id.replaceAll('-', ' ')}`, campus: 'Park Way', session: 'MWM', teacherId: m.teacherId })), meetings, slots: [] };
  if (role === 'teacher') { snapshot.meetings = meetings.filter(m => m.status === 'active' && (m.participantTeacherIds ?? [m.teacherId]).includes('teacher-a')); snapshot.teachers = snapshot.teachers!.filter(t => t.id === 'teacher-a'); snapshot.students = snapshot.students!.filter(s => snapshot.meetings!.some(m => m.studentId === s.id)); }
  const writes: { url: string; input: Record<string, unknown> }[] = [];
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/ptsc/bootstrap') return route.fulfill({ json: snapshot });
    if (path === '/api/ptsc/review-online' && role === 'admin') {
      const input = route.request().postDataJSON(); writes.push({ url: path, input });
      const m = meetings.find(m => m.id === input.meetingId)!;
      m.revision++; m.onlineRequest!.status = input.decision === 'approve' ? 'approved' : 'rejected'; m.onlineRequest!.decisionReason = input.reason;
      if (input.decision === 'approve') { m.status = 'active'; m.start = m.onlineRequest!.start; m.end = m.onlineRequest!.end; }
      return route.fulfill({ json: m });
    }
    writes.push({ url: path, input: {} }); await route.abort();
  });
  await page.goto(role === 'guardian' ? '/' : '/admin');
  return writes;
}

test('administration filters every tab count by teacher and reviews a compact request in a dialog', async ({ page }, info) => {
  const writes = await fixture(page, 'admin');
  const tabs = page.getByRole('tablist', { name: 'Visualização das reuniões' });
  await expect(tabs.getByRole('tab', { name: 'Agendadas 3', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.getByRole('tab', { name: 'Realizadas 2', exact: true })).toBeVisible();
  await expect(tabs.getByRole('tab', { name: 'Solicitações 2', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Solicitações de horário' })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Professor(a)', exact: true }).selectOption('teacher-b');
  await expect(tabs.getByRole('tab', { name: 'Agendadas 2', exact: true })).toBeVisible();
  await expect(tabs.getByRole('tab', { name: 'Realizadas 1', exact: true })).toBeVisible();
  await expect(tabs.getByRole('tab', { name: 'Solicitações 1', exact: true })).toBeVisible();
  await expect(page.locator('.section-heading h2').filter({ hasText: 'Reuniões' })).toContainText('2');
  await tabs.getByRole('tab', { name: /^Solicitações/ }).click();
  await expect(page.getByTestId('online-request')).toHaveCount(1);
  const request = page.getByTestId('online-request');
  await expect(request).toContainText('Oliver Example');
  await expect(request.getByRole('button', { name: 'Aprovar solicitação' })).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.screenshot({ path: `test-results/requests-compact-${info.project.name}.png`, fullPage: true });
  await request.getByRole('button').click();
  const details = page.getByTestId('online-request-details');
  await expect(details).toContainText('Precisamos de um horário presencial alternativo');
  await expect(details).toContainText('responsavel@example.test');
  await expect(details.getByRole('button', { name: 'Aprovar solicitação', exact: true })).toBeDisabled();
  await details.getByRole('checkbox').check();
  await details.getByLabel('Observação da administração').fill('Jornada e local confirmados.');
  await page.screenshot({ path: `test-results/requests-details-${info.project.name}.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await details.getByRole('button', { name: 'Aprovar solicitação', exact: true }).click();
  await expect(details).toContainText('Aprovada');
  expect(writes).toHaveLength(1); expect(writes[0].input).toMatchObject({ teacherConfirmed: true, decision: 'approve', meetingId: 'request-b' });
  await page.keyboard.press('Escape');
  await expect(tabs.getByRole('tab', { name: 'Agendadas 3', exact: true })).toBeVisible();
  await page.getByLabel('Data', { exact: true }).fill('2026-12-03');
  await expect(tabs.getByRole('tab', { name: 'Solicitações 1', exact: true })).toBeVisible();
  await page.getByLabel('Data', { exact: true }).fill('2026-12-04');
  await expect(tabs.getByRole('tab', { name: 'Solicitações 0', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Limpar filtros', exact: true }).click();
  await expect(tabs.getByRole('tab', { name: 'Solicitações 2', exact: true })).toBeVisible();
  await tabs.getByRole('tab', { name: /^Solicitações/ }).focus(); await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: /^Agendadas/ })).toBeFocused();
  await page.keyboard.press('End'); await expect(tabs.getByRole('tab', { name: /^Solicitações/ })).toBeFocused();
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('tab', { name: /^Scheduled/ })).toBeVisible();
  await expect(page.getByRole('tab', { name: /^Requests/ })).toHaveAttribute('aria-selected', 'true');
});

test('teacher retains only permitted meetings and has no Requests tab or review actions', async ({ page }) => {
  const writes = await fixture(page, 'teacher');
  await expect(page.getByRole('tab', { name: 'Agendadas 2', exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Realizadas 1', exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: /^Solicitações/ })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Solicitações de horário' })).toHaveCount(0);
  await expect(page.getByText('responsavel@example.test')).toHaveCount(0);
  expect(writes).toEqual([]);
});

test('guardian keeps its own request area with compact rows and read-only expanded details', async ({ page }) => {
  const writes = await fixture(page, 'guardian');
  await expect(page.getByRole('tablist', { name: 'Visualização das reuniões' })).toHaveCount(0);
  const area = page.getByRole('region', { name: 'Solicitações de horário' });
  await expect(area.getByRole('button', { name: 'Solicitar outro horário', exact: true })).toBeVisible();
  await area.getByTestId('online-request').first().getByRole('button').click();
  await expect(page.getByRole('dialog')).toContainText('Precisamos de um horário presencial alternativo');
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Aprovar solicitação' })).toHaveCount(0);
  expect(writes).toEqual([]);
});
