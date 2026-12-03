import { test, expect, type Page } from '@playwright/test';

async function openSearch(page: Page, baseURL: string) {
  const email = `partial-${test.info().project.name}-${test.info().title.includes('late') ? 'late' : 'basic'}@example.test`;
  const requested = await page.request.post('/api/auth/request', { headers: { Origin: baseURL }, data: { email, area: 'guardian' } });
  expect(requested.status()).toBe(200); const challenge = await requested.json();
  expect((await page.request.post('/api/auth/verify', { headers: { Origin: baseURL }, data: { challengeId: challenge.challengeId, code: challenge.demoCode, area: 'guardian' } })).status()).toBe(200);
  await page.goto('/'); await page.getByRole('button', { name: 'Solicitar outro horário', exact: true }).click();
  return page.getByRole('dialog');
}
const rows = [
  { id: 'demo-s2', name: 'Pedro Exemplo', session: 'TTHA', campus: 'Park Way', teacherId: 'demo-t2', teacherName: 'Oliver Example' },
  { id: 'demo-s5', name: 'Sofia Exemplo', session: 'TTHM', campus: 'Park Way', teacherId: 'demo-t2', teacherName: 'Oliver Example' }
];

test('partial search debounces, counts spaces, requires selection and supports keyboard and both languages', async ({ page, baseURL }, info) => {
  const dialog = await openSearch(page, baseURL!), input = dialog.getByRole('combobox', { name: 'Buscar aluno' });
  await page.clock.install();
  const queries: string[] = []; let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/ptsc/students', async route => {
    const query = route.request().postDataJSON().name as string; queries.push(query);
    if (query === 'Pedro') await gate;
    await route.fulfill({ json: query === 'P e' || query === 'Nada' ? [] : rows });
  });
  await input.fill('Pe'); await page.clock.fastForward(500); expect(queries).toEqual([]);
  await input.fill('   '); await page.clock.fastForward(500); expect(queries).toEqual([]);
  await input.fill('P e'); await page.clock.fastForward(350);
  await expect(dialog.getByText('Não encontramos um aluno disponível para agendamento com esse nome. Confira a escrita ou fale com a escola.')).toBeVisible(); expect(queries).toEqual(['P e']);
  await input.fill('Ped'); await page.clock.fastForward(100); await input.fill('Pedro'); await page.clock.fastForward(350);
  await expect(dialog.getByRole('status').filter({ hasText: 'Buscando alunos' })).toBeVisible();
  expect(queries).toEqual(['P e', 'Pedro']); release();
  await expect(dialog.getByRole('listbox').getByRole('option')).toHaveCount(2); await expect(dialog.getByTestId('selected-student')).toHaveCount(0);
  await input.press('Enter'); await expect(dialog.getByTestId('selected-student')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: `test-results/partial-search-${info.project.name}-results.png`, fullPage: true });
  await input.press('ArrowDown'); await input.press('Enter');
  await expect(dialog.getByTestId('selected-student')).toContainText('Pedro Exemplo'); await expect(dialog.getByTestId('selected-student')).toContainText('Oliver Example');
  await dialog.getByRole('button', { name: 'Alterar aluno', exact: true }).click(); await expect(input).toHaveValue('');
  await expect(dialog.getByRole('button', { name: 'Enviar solicitação', exact: true })).toBeDisabled();
  await input.fill('Nada'); await page.clock.fastForward(350); await expect(dialog.getByRole('listbox').getByRole('option')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Fechar', exact: true }).click(); await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.getByRole('button', { name: 'Request another time', exact: true }).click();
  const english = page.getByRole('dialog'); await english.getByRole('combobox', { name: 'Search student' }).fill('Ped'); await page.clock.fastForward(350);
  await expect(english.getByRole('listbox', { name: 'Select the student' })).toBeVisible();
  await expect(english.getByTestId('selected-student')).toHaveCount(0);
  await english.getByRole('combobox', { name: 'Search student' }).press('ArrowUp'); await english.getByRole('combobox', { name: 'Search student' }).press('Enter');
  await expect(english.getByTestId('selected-student')).toContainText('Sofia Exemplo');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});

test('a late response cannot replace a new query or selection; errors clear results and honor cooldown', async ({ page, baseURL }) => {
  const dialog = await openSearch(page, baseURL!), input = dialog.getByRole('combobox', { name: 'Buscar aluno' });
  await page.clock.install(); let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; }); const queries: string[] = [];
  await page.route('**/api/ptsc/students', async route => {
    const name = route.request().postDataJSON().name; queries.push(name);
    if (name === 'Ped') { await gate; await route.fulfill({ json: [rows[0]] }).catch(() => {}); }
    else if (name === 'Limite') await route.fulfill({ status: 429, json: { error: 'STUDENT_SEARCH_RATE_LIMIT', retryAfter: 60 } });
    else await route.fulfill({ json: [rows[1]] });
  });
  await input.fill('Ped'); await page.clock.fastForward(350); await expect.poll(() => queries.includes('Ped')).toBe(true);
  await input.fill('Sof'); await page.clock.fastForward(350); await expect(dialog.getByRole('listbox').getByRole('option')).toHaveText(/Sofia Exemplo/);
  release(); await page.clock.fastForward(350); await expect(dialog.getByRole('listbox').getByRole('option')).toHaveCount(1); await expect(dialog.getByRole('listbox').getByRole('option')).not.toContainText('Pedro Exemplo');
  await input.fill('Limite'); await page.clock.fastForward(350); await expect(dialog.getByRole('alert')).toContainText('Limite de pesquisas'); await expect(dialog.getByRole('listbox').getByRole('option')).toHaveCount(0);
  const before = queries.length; await input.fill('Sofia'); await page.clock.fastForward(1000); expect(queries).toHaveLength(before);
  await page.clock.fastForward(61000); await page.clock.fastForward(350); await expect(dialog.getByRole('listbox').getByRole('option')).toContainText('Sofia Exemplo');
  await dialog.getByRole('listbox').getByRole('option').click(); await expect(dialog.getByTestId('selected-student')).toContainText('Sofia Exemplo');
});
