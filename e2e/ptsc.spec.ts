import { test, expect, type Page } from '@playwright/test';
import { checkLayout } from './responsive';
import { DEMO_STAFF_PASSWORDS } from '../src/lib/demo/staff-accounts';

async function login(page: Page, email: string, area = '/') {
  await page.goto(area);
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await checkLayout(page, 'login', true);
  let cookieHeader: string | null;
  if (area === '/admin') {
    await expect(page.getByRole('button', { name: 'Receber código de acesso' })).toHaveCount(0);
    await page.getByLabel('Senha', { exact: true }).fill('incorrect-demo-password');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'E-mail ou senha inválidos.' })).toBeVisible();
    await page.getByLabel('Senha', { exact: true }).fill(DEMO_STAFF_PASSWORDS[email.startsWith('teacher.') ? 'teacher' : 'admin']);
    const accepted = page.waitForResponse(response => response.url().endsWith('/api/auth/staff-login') && response.status() === 200);
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    cookieHeader = await (await accepted).headerValue('set-cookie');
  } else {
    await page.getByRole('button', { name: 'Receber código de acesso' }).click();
    const code = await page.getByTestId('demo-code').innerText();
    await checkLayout(page, 'otp');
    await page.getByLabel('Código de 6 dígitos').fill('000000');
    await page.getByRole('button', { name: 'Verificar e entrar' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Código inválido' })).toBeVisible();
    await page.getByLabel('Código de 6 dígitos').fill(code);
    const accepted = page.waitForResponse(response => response.url().endsWith('/api/auth/verify') && response.status() === 200);
    await page.getByRole('button', { name: 'Verificar e entrar' }).click();
    cookieHeader = await (await accepted).headerValue('set-cookie');
  }
  expect(cookieHeader).toMatch(/ptsc_session=.+;.*HttpOnly/i);
  expect(cookieHeader).toMatch(/SameSite=Strict/i);
  await expect(page.getByRole('button', { name: 'Sair', exact: true })).toBeVisible();
  await checkLayout(page, 'home', true);
}
async function finish(page: Page, button: string, admin = false) {
  await page.getByRole('button', { name: button, exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pronto. Sua agenda foi atualizada!' })).toBeVisible();
  if (admin) await expect(page.getByText('Operação concluída no repositório demonstrativo.')).toBeVisible();
  else {
    await expect(page.locator('.result')).not.toContainText('Monday');
    await expect(page.locator('.result')).not.toContainText('Google Calendar');
    await expect(page.locator('.result')).not.toContainText('Pendente');
  }
  await checkLayout(page, 'confirmation');
  await page.getByRole('button', { name: 'Voltar aos encontros' }).click();
}

test('guardian completes all four operations without technical approval panels', async ({ page }, info) => {
  const mobile = !!info.project.use.isMobile, email = mobile ? 'semreuniao@example.test' : 'familia@example.test', student = mobile ? 'Sofia Exemplo' : 'Pedro Exemplo';
  await login(page, email);
  const cookies = await page.context().cookies();
  // Check SameSite on the actual response above; the Windows WebKit cookie export reports None.
  expect(cookies.find(c => c.name === 'ptsc_session')).toMatchObject({ httpOnly: true });
  await expect(page.getByRole('heading', { name: student, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await checkLayout(page, 'student-search');
  for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.querySelector('dialog')?.contains(document.activeElement))).toBe(true);
  await page.getByLabel('Buscar aluno').fill(student.slice(0, 3));
  await page.getByRole('option', { name: new RegExp(student) }).click();
  await expect(page.locator('.calendar-grid button:not([disabled])')).toHaveCount(4);
  await expect(page.locator('.calendar-grid button:not([disabled])')).toHaveText(['1', '2', '3', '4']);
  await page.locator('.calendar-grid button:not([disabled])').nth(1).click();
  await page.locator('.slot:not([disabled])').last().click();
  await expect(page.getByTestId('slot-hold')).toContainText('Horário reservado por mais');
  await checkLayout(page, 'calendar-slots', true);
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.locator('.review-summary').getByText('Espaço físico da Joyful Village', { exact: true })).toBeVisible();
  await page.getByLabel('Nome completo do responsável').fill('Marina de Exemplo');
  await page.getByLabel('Celular com DDD').fill('61991234567');
  await page.getByLabel('Autorizo avisos').check();
  await checkLayout(page, 'contact-form', true);
  await page.getByRole('dialog').getByLabel('E-mail', { exact: true }).fill(`${mobile ? 'contato.sofia' : 'contato.pedro'}@example.test`);
  await expect(page.getByRole('button', { name: 'Confirmar agendamento', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Verificar novo e-mail', exact: true }).click();
  const contactCode = await page.locator('.email-verification .dev-code strong').innerText();
  await checkLayout(page, 'contact-otp');
  await page.getByLabel('Código de 6 dígitos').fill(contactCode);
  await page.getByRole('button', { name: 'Confirmar novo e-mail', exact: true }).click();
  await expect(page.getByText('Novo e-mail verificado', { exact: true })).toBeVisible();
  // A completed write can be dismissed even while the follow-up list refresh is still pending.
  let releaseRefresh!: () => void;
  const refreshGate = new Promise<void>(resolve => { releaseRefresh = resolve; });
  let refreshStarted = false;
  await page.route('**/api/ptsc/bootstrap', async route => { refreshStarted = true; await refreshGate; await route.continue(); }, { times: 1 });
  try {
    await page.getByRole('button', { name: 'Confirmar agendamento', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Pronto. Sua agenda foi atualizada!' })).toBeVisible();
    await expect.poll(() => refreshStarted).toBe(true);
    await expect(page.locator('.result')).not.toContainText('Pendente');
    await page.getByRole('dialog').getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  } finally { releaseRefresh(); }
  let card = page.locator('.meeting-card').filter({ has: page.getByRole('heading', { name: student, exact: true }) });
  await expect(card.locator('.meeting-detail').getByText('Presencial · Espaço físico da Joyful Village', { exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'Remarcar', exact: true }).click();
  await checkLayout(page, 'reschedule');
  await page.locator('.calendar-grid button:not([disabled])').last().click();
  await expect(page.locator('.slot-heading')).toContainText('4 de dezembro');
  await page.locator('.slot:not([disabled])').last().click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await finish(page, 'Confirmar remarcação');
  card = page.locator('.meeting-card').filter({ has: page.getByRole('heading', { name: student, exact: true }) });
  await card.getByRole('button', { name: 'Alterar modalidade', exact: true }).click();
  await expect(page.getByText('A data e o horário atuais serão mantidos.')).toBeVisible();
  await checkLayout(page, 'keep-format');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await finish(page, 'Confirmar modalidade');
  card = page.locator('.meeting-card').filter({ has: page.getByRole('heading', { name: student, exact: true }) });
  await expect(card.getByText('O link do Meet ficará disponível', { exact: false })).toBeVisible();
  await expect(card.locator('.operation-details')).toHaveCount(0);
  await card.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await checkLayout(page, 'cancel-form');
  await page.getByLabel('Motivo do cancelamento (opcional)').fill('Teste fictício de fluxo completo');
  await page.getByLabel('Confirmar cancelamento', { exact: true }).check();
  await finish(page, 'Confirmar cancelamento');
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0);
  const width = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: window.innerWidth }));
  expect(width.scroll).toBeLessThanOrEqual(width.viewport);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Hello! Let’s follow this journey together.' })).toBeVisible();
  await checkLayout(page, 'guardian-english', true);
  await page.getByRole('button', { name: 'Schedule PTSC', exact: true }).first().click();
  await page.getByLabel('Search student').fill(student.split(' ')[0]);
  await page.getByRole('option', { name: new RegExp(student) }).click();
  await expect(page.locator('.calendar')).toBeVisible();
  await checkLayout(page, 'calendar-english', true);
  await page.locator('.calendar-grid button:not([disabled])').nth(1).click();
  await page.locator('.slot:not([disabled])').last().click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('.review-summary').getByText('Joyful Village premises', { exact: true })).toBeVisible();
  await page.getByLabel('Guardian’s full name').fill('Marina de Exemplo');
  await page.getByLabel('Mobile number with area code').fill('61991234567');
  await checkLayout(page, 'contact-english', true);
  await page.keyboard.press('Escape');
  await page.reload(); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Hello! Let’s follow this journey together.' })).toBeVisible();
  await page.screenshot({ path: `test-results/${info.project.name}-guardian.png`, fullPage: true });
});

test('temporary selection prevents a competing reservation and closing releases it', async ({ browser, page }, info) => {
  const mobile = !!info.project.use.isMobile;
  await page.clock.install();
  let availabilityReads = 0, responsesAvailable = false;
  await page.route('**/api/ptsc/availability?*', route => { availabilityReads++; return responsesAvailable ? route.continue() : route.fulfill({ json: [] }); });
  const firstEmail = mobile ? 'familia@example.test' : 'semreuniao@example.test';
  const secondEmail = mobile ? 'outra@example.test' : 'homonimo@example.test';
  await login(page, firstEmail);
  const otherContext = await browser.newContext({ baseURL: 'http://127.0.0.1:3000' });
  const other = await otherContext.newPage();
  try {
    await login(other, secondEmail);
    const otherData = await (await other.request.get('/api/ptsc/bootstrap')).json() as { students: { id: string; teacherId: string }[]; meetings: { id: string; studentId: string }[] };
    if (mobile) await page.locator('.meeting-card').filter({ has: page.getByRole('heading', { name: 'Ana Clara Exemplo', exact: true }) }).getByRole('button', { name: 'Remarcar', exact: true }).click();
    else {
      await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
      await page.getByLabel('Buscar aluno').fill('Sofia Exemplo');
      await page.clock.fastForward(350);
      await page.getByRole('option', { name: /Sofia Exemplo/ }).click();
    }
    await expect(page.getByText('Não há horários livres nessa modalidade. Escolha outra data ou contate a administração.')).toBeVisible();
    responsesAvailable = true;
    await page.clock.fastForward(61000);
    await expect(page.locator('.calendar-grid button:not([disabled])').first()).toBeVisible();
    expect(availabilityReads).toBeGreaterThanOrEqual(2);
    await page.unroute('**/api/ptsc/availability?*');
    await page.locator('.calendar-grid button:not([disabled])').first().click();
    const acquired = page.waitForResponse(response => response.url().endsWith('/api/ptsc/hold') && response.status() === 200);
    await page.locator('.slot:not([disabled])').first().click();
    const response = await acquired, selection = response.request().postDataJSON() as { studentId: string; slotId: string; format: string };
    const hold = await response.json() as { token: string; acquiredAt: string; expiresAt: string };
    expect(+new Date(hold.expiresAt) - +new Date(hold.acquiredAt)).toBe(300000);
    await expect(page.getByTestId('slot-hold')).toBeVisible();
    await checkLayout(page, 'temporary-priority', true);
    const student = otherData.students[0], meeting = otherData.meetings.find(m => m.studentId === student.id);
    const contender = { studentId: student.id, slotId: selection.slotId, format: selection.format, ...(meeting ? { meetingId: meeting.id } : {}) };
    const denied = await other.request.post('/api/ptsc/hold', { headers: { Origin: 'http://127.0.0.1:3000' }, data: contender });
    expect(denied.status()).toBe(409);
    expect(await denied.json()).toMatchObject({ error: 'HOLD_CONFLICT' });
    const availability = await (await other.request.get(`/api/ptsc/availability?${new URLSearchParams({ studentId: student.id, format: selection.format, ...(meeting ? { meetingId: meeting.id } : {}) })}`)).json() as { id: string; available: boolean }[];
    expect(availability.find(s => s.id === selection.slotId)?.available).toBe(false);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    let secondToken = '';
    await expect.poll(async () => {
      const result = await other.request.post('/api/ptsc/hold', { headers: { Origin: 'http://127.0.0.1:3000' }, data: contender });
      if (result.status() === 200) secondToken = (await result.json() as { token: string }).token;
      return result.status();
    }).toBe(200);
    await other.request.post('/api/ptsc/release-hold', { headers: { Origin: 'http://127.0.0.1:3000' }, data: { studentId: student.id, holdToken: secondToken } });
  } finally { await otherContext.close(); }
});

test('teacher is read only and APIs remove guardian contact data', async ({ page }, info) => {
  const email = info.project.use.isMobile ? 'teacher.oliver@example.test' : 'teacher.clara@example.test';
  await login(page, email, '/admin');
  await expect(page.getByText('Somente leitura · apenas suas reuniões')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remarcar', exact: true })).toHaveCount(0);
  const row = page.locator('.meeting-row').first(), open = row.getByRole('button');
  await expect(row).toBeVisible();
  await expect(page.locator('.row-contact')).toHaveCount(0);
  await open.focus(); await page.keyboard.press('Enter');
  const details = page.getByRole('dialog');
  await expect(details.getByRole('heading', { name: 'Detalhes da reunião' })).toBeVisible();
  await expect(details.locator('.contact-detail')).toHaveCount(0);
  await expect(details.getByRole('button', { name: 'Remarcar', exact: true })).toHaveCount(0);
  await checkLayout(page, 'teacher-meeting-details', true);
  await page.keyboard.press('Escape');
  await expect(details).toHaveCount(0); await expect(open).toBeFocused();
  await page.getByText('Suas disponibilidades', { exact: true }).click();
  await checkLayout(page, 'teacher-availability', true);
  const bootstrap = await page.request.get('/api/ptsc/bootstrap');
  const raw = await bootstrap.text(); expect(raw).not.toContain('familia@example.test'); expect(raw).not.toContain('ownerEmail'); expect(raw).not.toContain('contact');
  const forbidden = await page.request.post('/api/ptsc/operate', { headers: { Origin: 'http://127.0.0.1:3000' }, data: {} }); expect(forbidden.status()).toBe(403);
  const csrf = await page.request.post('/api/auth/logout', { headers: { Origin: 'https://untrusted.example' }, data: {} }); expect(csrf.status()).toBe(403);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your conversations, all together.' })).toBeVisible();
  await checkLayout(page, 'teacher-english');
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  await checkLayout(page, 'staff-password-english', true);
});

test('administration filters and reviews online exceptions while preserving current bookings', async ({ page, browser }, info) => {
  test.skip(info.project.name === 'mobile' && !info.project.metadata.responsive, 'Administrative filtering is covered by the isolated responsive matrix.');
  await login(page, 'admin@example.test', '/admin');
  const outsideCampus = await page.request.get('/api/ptsc/availability?studentId=demo-iate-student&format=in_person');
  expect(outsideCampus.status()).toBe(200);
  const iateSlots = await outsideCampus.json() as { inPersonCampus: string; start: string }[];
  expect(iateSlots.some(s => s.inPersonCampus === 'IATE')).toBe(true);
  const lookup = await page.request.post('/api/ptsc/students', { headers: { Origin: 'http://127.0.0.1:3000' }, data: { name: 'Ana Clara Exemplo' } });
  const choices = await lookup.json() as { id: string; campus: string }[];
  expect(choices.length).toBeGreaterThan(0);
  expect(choices.some(student => student.campus === 'IATE' && student.id === 'demo-iate-student')).toBe(true);
  await page.getByRole('combobox', { name: 'Session', exact: true }).selectOption('MWM');
  await expect(page.locator('.meeting-row')).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Unidade', exact: true }).selectOption('Park Way');
  await page.getByRole('textbox', { name: 'Buscar aluno ou responsável' }).fill('Sem correspondência fictícia');
  await expect(page.getByText('Nenhuma reunião com esses filtros.')).toBeVisible();
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.locator('.meeting-row').first()).toBeVisible();
  const snapshot = await (await page.request.get('/api/ptsc/bootstrap')).json() as { meetings: { start: string }[] };
  const date = snapshot.meetings[0].start.slice(0, 10);
  await page.getByLabel('Data', { exact: true }).fill(date);
  await expect(page.locator('.meeting-row')).toHaveCount(snapshot.meetings.filter(m => m.start.slice(0, 10) === date).length);
  await checkLayout(page, 'admin-date-filter');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await checkLayout(page, 'admin-filters', true);
  const row = page.locator('.meeting-row').filter({ hasText: 'Ana Clara Exemplo' }).filter({ hasText: 'MWM' });
  await row.getByRole('button').click();
  const card = page.getByRole('dialog');
  await expect(card.getByRole('heading', { name: 'Detalhes da reunião' })).toBeVisible();
  await checkLayout(page, 'admin-meeting-details', true);
  await card.getByRole('button', { name: 'Remarcar', exact: true }).click();
  await page.locator('.calendar-grid button:not([disabled])').last().click();
  await page.locator('.slot:not([disabled])').last().click();
  await checkLayout(page, 'admin-reschedule', true);
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await finish(page, 'Confirmar remarcação', true);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'A view of every conversation.' })).toBeVisible();
  await checkLayout(page, 'admin-english', true);
  await row.getByRole('button').click();
  await card.getByRole('button', { name: 'Change format', exact: true }).click();
  await expect(page.getByText('The current date and time will stay the same.')).toBeVisible();
  await checkLayout(page, 'admin-format-english');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await checkLayout(page, 'admin-review-english');
  await page.keyboard.press('Escape');
  await row.getByRole('button').click();
  await card.getByRole('button', { name: 'Cancel', exact: true }).click();
  await checkLayout(page, 'admin-cancel-english', true);
  await page.keyboard.press('Escape');
  await page.screenshot({ path: 'test-results/desktop-admin.png', fullPage: true });
  await page.getByRole('button', { name: 'PT', exact: true }).click();
  const familyContext = await browser.newContext({ baseURL: 'http://127.0.0.1:3000' });
  try { await onlineRequestScenario(await familyContext.newPage(), page, !!info.project.use.isMobile); }
  finally { await familyContext.close(); }
});

async function onlineRequestScenario(page: Page, adminPage: Page, mobile: boolean) {
  // Distinct family identities avoid bypassing the real five-minute OTP cooldown.
  const studentId = mobile ? 'demo-s4' : 'demo-s3';
  await login(page, mobile ? 'homonimo@example.test' : 'outra@example.test');
  const before = await (await page.request.get('/api/ptsc/bootstrap')).json();
  const original = before.meetings.find((m: { studentId: string; status: string }) => m.studentId === studentId && m.status === 'active');
  const studentName = before.students.find((s: { id: string }) => s.id === studentId).name as string;
  const submit = async (reason: string, time: string) => {
    await page.getByRole('button', { name: 'Solicitar outro horário', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('combobox', { name: 'Buscar aluno' }).fill(studentName.slice(0, 3));
    await dialog.getByRole('option', { name: new RegExp(studentName) }).filter({ hasText: 'Park Way' }).click();
    await dialog.getByLabel('Data', { exact: true }).selectOption('2026-12-01');
    await dialog.getByLabel('Horário', { exact: true }).fill(time);
    await dialog.getByLabel('Nome completo do responsável').fill('Marina de Exemplo');
    await dialog.getByLabel('Celular com DDD').fill('61991234567');
    await dialog.getByLabel('Motivo da solicitação').fill(reason);
    await checkLayout(page, 'online-request-form', true);
    await dialog.getByRole('button', { name: 'Enviar solicitação', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId('online-request').getByText('Em análise', { exact: true })).toBeVisible();
  };
  await submit('Teste de aprovação de horário excepcional.', '19:00');
  const pending = await (await page.request.get('/api/ptsc/bootstrap')).json();
  const preserved = pending.meetings.find((m: { id: string }) => m.id === original.id);
  expect(preserved.start).toBe(original.start);
  expect(preserved.status).toBe('active');
  expect(preserved.onlineRequest.status).toBe('pending');
  expect(preserved.onlineRequest.audit).toBeUndefined();
  {
    await adminPage.getByRole('button', { name: 'Atualizar', exact: true }).click();
    await adminPage.getByRole('tab', { name: /^Solicitações/ }).click();
    await adminPage.getByTestId('online-request').filter({ hasText: studentName }).getByRole('button').click();
    let request = adminPage.getByTestId('online-request-details');
    await expect(request.getByRole('button', { name: 'Aprovar solicitação', exact: true })).toBeDisabled();
    await request.getByRole('checkbox', { name: 'Confirmei a disponibilidade de todos os professores envolvidos e o local, quando presencial, para este horário.', exact: true }).check();
    await request.getByLabel('Observação da administração').fill('Horário confirmado com o professor.');
    await request.getByRole('button', { name: 'Aprovar solicitação', exact: true }).click();
    await expect(request.getByText('Aprovada', { exact: true })).toBeVisible();
    await checkLayout(adminPage, 'online-request-approved', true);
    await adminPage.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Atualizar', exact: true }).click();
    await expect(page.getByTestId('online-request').getByText('Aprovada', { exact: true })).toBeVisible();
    const approved = await (await page.request.get('/api/ptsc/bootstrap')).json();
    const meeting = approved.meetings.find((m: { id: string }) => m.id === original.id);
    expect(meeting.start).toBe('2026-12-01T22:00:00.000Z');
    expect(meeting.format).toBe('online');
    await submit('Teste de recusa com reunião preservada.', '19:20');
    await adminPage.getByRole('button', { name: 'Atualizar', exact: true }).click();
    await adminPage.getByTestId('online-request').filter({ hasText: studentName }).getByRole('button').click();
    request = adminPage.getByTestId('online-request-details');
    await request.getByLabel('Observação da administração').fill('Professor indisponível neste segundo horário.');
    await request.getByRole('button', { name: 'Recusar solicitação', exact: true }).click();
    await expect(request.getByText('Recusada', { exact: true })).toBeVisible();
    await adminPage.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Atualizar', exact: true }).click();
    await expect(page.getByTestId('online-request').getByText('Recusada', { exact: true })).toBeVisible();
    const declined = await (await page.request.get('/api/ptsc/bootstrap')).json();
    expect(declined.meetings.find((m: { id: string }) => m.id === original.id).start).toBe(meeting.start);
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Time requests' })).toBeVisible();
    await checkLayout(page, 'online-request-english', true);
  }
}

test('a verified new email searches and books without a prior guardian link and can request an online time', async ({ page }, info) => {
  const email = `new-family-${info.project.name}@example.test`, mobile = !!info.project.use.isMobile;
  const studentId = mobile ? 'demo-s5' : 'demo-s2', student = mobile ? 'Sofia Exemplo' : 'Pedro Exemplo';
  await login(page, email);
  await expect(page.getByText('Para começar, clique em Agendar PTSC, digite parte do nome e selecione o aluno.')).toBeVisible();
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByText('To get started, select Schedule PTSC, enter part of the name and select the student.')).toBeVisible();
  await page.getByRole('button', { name: 'PT', exact: true }).click();
  const before = await (await page.request.get('/api/ptsc/bootstrap')).json();
  expect(before.students).toEqual([]); expect(before.meetings).toEqual([]);
  await page.getByRole('button', { name: 'Solicitar outro horário', exact: true }).click();
  const request = page.getByRole('dialog');
  await request.getByLabel('Buscar aluno', { exact: true }).fill(student);
  await expect(request.getByTestId('selected-student')).toHaveCount(0);
  await request.getByRole('option', { name: new RegExp(student) }).click();
  await expect(request.getByTestId('selected-student')).toContainText(student);
  await checkLayout(page, 'new-family-online-lookup', true);
  await request.getByLabel('Nome completo do responsável', { exact: true }).fill('Família de Exemplo');
  await request.getByLabel('Celular com DDD', { exact: true }).fill('61991234567');
  await request.getByLabel('Motivo da solicitação', { exact: true }).fill('Precisamos de outro horário online.');
  await request.getByRole('button', { name: 'Enviar solicitação', exact: true }).click();
  await expect(page.getByText('Solicitação enviada para análise.')).toBeVisible();
  await page.getByRole('button', { name: 'Agendar PTSC', exact: true }).first().click();
  const wizard = page.getByRole('dialog');
  await wizard.getByLabel('Buscar aluno', { exact: true }).fill(student);
  await wizard.getByRole('option', { name: new RegExp(student) }).click();
  await page.locator('.calendar-grid button:not([disabled])').first().click();
  await page.locator('.slot:not([disabled])').first().click();
  await wizard.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(wizard.locator('.review-summary')).toContainText('Oliver Example');
  await wizard.getByLabel('Nome completo do responsável', { exact: true }).fill('Família de Exemplo');
  await wizard.getByLabel('Celular com DDD', { exact: true }).fill('61991234567');
  await finish(page, 'Confirmar agendamento');
  const after = await (await page.request.get('/api/ptsc/bootstrap')).json();
  expect(after.meetings.some((m: { studentId: string; status: string }) => m.studentId === studentId && m.status === 'active')).toBe(true);
  const privateLookup = await page.request.post('/api/ptsc/students', { headers: { Origin: 'http://127.0.0.1:3000' }, data: { name: 'Ana Clara Exemplo' } });
  const remaining = await privateLookup.json() as { id: string; campus: string }[];
  expect(remaining.some(s => s.id === studentId || s.id === 'demo-s1' || s.id === 'demo-s4')).toBe(false);
  expect(remaining.some(s => s.id === 'demo-iate-student' && s.campus === 'IATE')).toBe(true);
  await checkLayout(page, 'new-family-booked', true);
});

