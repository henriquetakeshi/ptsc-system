import { test, expect, type Page } from '@playwright/test';
import { DEMO_STAFF_PASSWORDS } from '../src/lib/demo/staff-accounts';
import { checkLayout } from './responsive';

async function signIn(page: Page, email: string, staff: boolean | 'teacher' = false) {
  await page.goto(staff ? '/admin' : '/'); await page.getByLabel('E-mail', { exact: true }).fill(email);
  if (staff) { await page.getByLabel('Senha', { exact: true }).fill(staff === 'teacher' ? DEMO_STAFF_PASSWORDS.teacher : DEMO_STAFF_PASSWORDS.admin); await page.getByRole('button', { name: 'Entrar', exact: true }).click(); }
  else { await page.getByRole('button', { name: 'Receber código de acesso' }).click(); await page.getByLabel('Código de 6 dígitos').fill(await page.getByTestId('demo-code').innerText()); await page.getByRole('button', { name: 'Verificar e entrar' }).click(); }
  await expect(page.getByRole('button', { name: 'Sair', exact: true })).toBeVisible();
}
async function checkEmptyIateFilters(page: Page) {
  const campus = page.getByRole('combobox', { name: 'Unidade', exact: true });
  const session = page.getByRole('combobox', { name: 'Session', exact: true });
  expect(await campus.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(['', 'Park Way', 'IATE']);
  expect(await session.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(['', 'MWM', 'MWA', 'TTHM', 'TTHA', 'IATE:TTHM', 'IATE:TTHA']);
  const teachers = page.getByRole('combobox', { name: 'Professor(a)', exact: true });
  expect(await teachers.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).not.toContain('directory-only');
  await session.selectOption('IATE:TTHM');
  await expect(campus).toHaveValue('IATE');
  await expect(page.locator('.meeting-row')).toHaveCount(0);
  await campus.selectOption('Park Way');
  await expect(session).toHaveValue('');
  await session.selectOption('IATE:TTHA');
  await expect(page.locator('.meeting-row')).toHaveCount(0);
  await page.getByRole('button', { name: 'Limpar filtros', exact: true }).click();
}
async function complete(page: Page, label: string) {
  await page.getByRole('dialog').getByRole('button', { name: label, exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pronto. Sua agenda foi atualizada!' })).toBeVisible();
  await expect(page.locator('.result')).not.toContainText('Monday');
  await expect(page.locator('.result')).not.toContainText('Pendente');
  await page.getByRole('button', { name: 'Voltar aos encontros' }).click();
}

test('IATE family books, changes format and location, reschedules and cancels; staff filters preserve the academic unit', async ({ page, browser }, info) => {
  const adminContext = await browser.newContext(info.project.use), admin = await adminContext.newPage();
  await admin.route('**/api/ptsc/bootstrap', async route => {
    const response = await route.fetch();
    const data = await response.json() as { teachers?: { id: string; name: string }[] };
    if (Array.isArray(data.teachers) && !data.teachers.some(teacher => teacher.id === 'directory-only')) data.teachers.push({ id: 'directory-only', name: 'Employee without PTSC meetings' });
    await route.fulfill({ response, json: data });
  });
  await signIn(admin, 'admin@example.test', true);
  await checkEmptyIateFilters(admin);
  await adminContext.close();
  const teacherContext = await browser.newContext(info.project.use), teacher = await teacherContext.newPage();
  await signIn(teacher, 'teacher.oliver@example.test', 'teacher');
  await checkEmptyIateFilters(teacher);
  await teacherContext.close();
  await signIn(page, `iate-${info.project.name}@example.test`);
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
  let dialog = page.getByRole('dialog'); await dialog.getByLabel('Buscar aluno', { exact: true }).fill('Ana');
  await expect(dialog.getByTestId('selected-student')).toHaveCount(0);
  await dialog.getByRole('option', { name: /IATE/ }).click();
  await expect(dialog.getByText('Ana Clara Exemplo · TTHM · IATE', { exact: true })).toBeVisible();
  await page.locator('.calendar-grid button:not([disabled])').last().click();
  await expect(page.getByTestId('iate-friday-notice')).toContainText('exclusivamente no espaço físico da Joyful Village no Park Way');
  await page.getByRole('dialog').last().getByRole('button', { name: 'Entendi', exact: true }).click();
  await page.locator('.calendar-grid button:not([disabled])').first().click();
  const first = page.locator('.slot:not([disabled])').first(); await expect(first).toContainText('14:00'); await first.click();
  await expect(page.getByTestId('slot-hold')).toBeVisible();
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(dialog.locator('.review-summary')).toContainText('IATE');
  await expect(dialog.locator('.review-summary')).toContainText('Unidade IATE da Joyful Village');
  await dialog.getByLabel('Nome completo do responsável', { exact: true }).fill('Responsável de Exemplo');
  await dialog.getByLabel('Celular com DDD', { exact: true }).fill('61991234567');
  await checkLayout(page, 'iate-review', true); await complete(page, 'Confirmar agendamento');
  const own = () => page.locator('.meeting-card').filter({ hasText: 'IATE' });
  await expect(own()).toContainText('Unidade IATE da Joyful Village');
  let bootstrap = await (await page.request.get('/api/ptsc/bootstrap')).json();
  const id = bootstrap.meetings.find((m: { studentId: string }) => m.studentId === 'demo-iate-student').id;
  expect(bootstrap.meetings.find((m: { id: string }) => m.id === id)).toMatchObject({ campus: 'IATE', venueCampus: 'IATE' });
  await own().getByRole('button', { name: 'Alterar modalidade', exact: true }).click();
  dialog = page.getByRole('dialog'); await expect(dialog.getByText('A data e o horário atuais serão mantidos.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click(); await complete(page, 'Confirmar modalidade');
  await own().getByRole('button', { name: 'Remarcar', exact: true }).click(); dialog = page.getByRole('dialog');
  await page.locator('.calendar-grid button:not([disabled])').last().click();
  await expect(page.getByTestId('iate-friday-notice')).toContainText('exclusivamente no espaço físico da Joyful Village no Park Way');
  await page.getByRole('dialog').last().getByRole('button', { name: 'Entendi', exact: true }).click();
  await page.locator('.slot:not([disabled])').first().click();
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click(); await complete(page, 'Confirmar remarcação');
  await own().getByRole('button', { name: 'Alterar modalidade', exact: true }).click(); dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(dialog.locator('.review-summary').last()).toContainText('Espaço físico da Joyful Village');
  await expect(dialog.locator('.review-summary').last()).not.toContainText('Unidade IATE da Joyful Village');
  await complete(page, 'Confirmar modalidade');
  await checkLayout(page, 'iate-friday-park-way', true);
  const postBookingAdminContext = await browser.newContext(info.project.use), postBookingAdmin = await postBookingAdminContext.newPage();
  await signIn(postBookingAdmin, 'admin@example.test', true);
  await postBookingAdmin.getByRole('combobox', { name: 'Session', exact: true }).selectOption('TTHM');
  await expect(postBookingAdmin.getByRole('combobox', { name: 'Unidade', exact: true })).toHaveValue('Park Way');
  await postBookingAdmin.getByRole('combobox', { name: 'Session', exact: true }).selectOption('IATE:TTHM');
  await expect(postBookingAdmin.locator('.meeting-row')).toHaveCount(1);
  await expect(postBookingAdmin.locator('.meeting-row')).toContainText('IATE');
  await postBookingAdmin.locator('.meeting-row-open').click(); await expect(postBookingAdmin.getByRole('dialog')).toContainText('Espaço físico da Joyful Village');
  await checkLayout(postBookingAdmin, 'iate-admin-details', true); await postBookingAdminContext.close();
  await own().getByRole('button', { name: 'Cancelar', exact: true }).click(); dialog = page.getByRole('dialog');
  await dialog.getByRole('checkbox', { name: 'Confirmar cancelamento', exact: true }).check(); await complete(page, 'Confirmar cancelamento');
  bootstrap = await (await page.request.get('/api/ptsc/bootstrap')).json();
  expect(bootstrap.meetings.find((m: { id: string }) => m.id === id)).toMatchObject({ campus: 'IATE', venueCampus: 'Park Way', status: 'cancelled' });
});
