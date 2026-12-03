import { test, expect, type Page } from '@playwright/test';
import type { Bootstrap, MeetingView } from '../src/components/types';

async function mockSchedule(page: Page, role: 'admin' | 'teacher' | 'guardian') {
  const writeCalls: string[] = [];
  const start = '2026-12-01T15:45:00Z';
  const meeting = (id: string, end: string, status: 'active' | 'cancelled' = 'active'): MeetingView => ({
    id, studentId: id, campus: 'Park Way', teacherId: 'synthetic-teacher', slotId: id, start, end,
    status, format: 'in_person', revision: 1, canManage: role === 'admin'
  });
  const names = ['Aluna Encerrada', 'Aluno em Andamento', 'Aluna Futura', 'Aluno Cancelado'];
  const meetings = [meeting('ended', '2026-12-01T15:59:59Z'), meeting('ending', '2026-12-01T16:00:02Z'), meeting('future', '2026-12-02T16:00:00Z'), meeting('cancelled', '2026-12-01T15:00:00Z', 'cancelled')];
  const snapshot: Bootstrap = {
    actor: { email: `${role}@example.test`, role, ...(role === 'teacher' ? { teacherId: 'synthetic-teacher' } : {}), expires: 9999999999999 },
    demo: true, serverNow: '2026-12-01T16:00:00Z', writesEnabled: true, meetings,
    teachers: [{ id: 'synthetic-teacher', name: 'Professora Exemplo' }],
    students: meetings.map((row, index) => ({ id: row.studentId, name: names[index], campus: 'Park Way', session: 'MWM', teacherId: 'synthetic-teacher' })), slots: []
  };
  // Intentionally wrong browser date: grouping must follow the server baseline.
  await page.clock.install({ time: new Date('2036-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2036-01-01T00:00:01Z'));
  await page.route('**/api/**', async route => {
    if (route.request().method() !== 'GET') writeCalls.push(route.request().url());
    if (new URL(route.request().url()).pathname === '/api/ptsc/bootstrap') await route.fulfill({ json: snapshot });
    else await route.abort();
  });
  await page.goto(role === 'guardian' ? '/' : '/admin');
  return writeCalls;
}

for (const role of ['admin', 'teacher'] as const) {
  test(`${role} automatically moves ended meetings to Completed without changing records or permissions`, async ({ page }) => {
    const writes = await mockSchedule(page, role);
    const schedule = page.getByRole('tab', { name: /^Agenda/ });
    const completed = page.getByRole('tab', { name: /^Realizadas/ });
    await expect(schedule).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.meeting-row').filter({ hasText: 'Aluna Encerrada' })).toHaveCount(0);
    await expect(page.locator('.meeting-row').filter({ hasText: 'Aluno em Andamento' })).toHaveCount(1);
    await expect(page.locator('.meeting-row').filter({ hasText: 'Aluno Cancelado' })).toHaveCount(1);
    await page.clock.runFor(2100);
    await expect(page.locator('.meeting-row').filter({ hasText: 'Aluno em Andamento' })).toHaveCount(0);
    await expect(page.locator('.meeting-row').filter({ hasText: 'Aluna Futura' })).toHaveCount(1);
    await expect(completed).toContainText('2');
    await schedule.focus(); await page.keyboard.press('ArrowRight');
    await expect(completed).toBeFocused(); await expect(completed).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.meeting-row')).toHaveCount(2);
    await expect(page.locator('.meeting-row').first()).toContainText('Aluno em Andamento');
    await expect(page.locator('.meeting-row').filter({ hasText: 'Aluno Cancelado' })).toHaveCount(0);
    await page.getByRole('textbox', { name: 'Buscar aluno ou responsável' }).fill('Encerrada');
    await expect(page.locator('.meeting-row')).toHaveCount(1);
    await page.getByRole('button', { name: 'Limpar filtros', exact: true }).click();
    await page.locator('.meeting-row').filter({ hasText: 'Aluna Encerrada' }).getByRole('button').click();
    const details = page.getByRole('dialog');
    await expect(details).toContainText('Realizada');
    if (role === 'teacher') await expect(details.getByRole('button', { name: 'Cancelar', exact: true })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.getByRole('tab', { name: /^Completed/ })).toHaveAttribute('aria-selected', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `test-results/completed-${role}-${test.info().project.name}.png`, fullPage: true });
    expect(writes).toEqual([]);
  });
}

test('guardian keeps the existing meeting cards and has no Completed tab', async ({ page }) => {
  const writes = await mockSchedule(page, 'guardian');
  await expect(page.getByRole('tablist', { name: 'Visualização das reuniões' })).toHaveCount(0);
  await expect(page.locator('.meeting-card').filter({ hasText: 'Aluna Encerrada' })).toBeVisible();
  expect(writes).toEqual([]);
});
