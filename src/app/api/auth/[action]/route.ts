import { type NextRequest } from 'next/server';
import { runtime } from '@/lib/runtime';
import { body, clientKey, demoGuard, json, safe, sameOrigin, sessionCookie } from '@/lib/http';
import { DomainError } from '@/lib/domain/model';
export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  return safe(async () => {
    sameOrigin(request);
    const app = await runtime(); demoGuard(request, app.demo);
    const { action } = await context.params;
    const input = await body(request), area = input.area === 'admin' ? 'admin' : 'guardian';
    const token = request.cookies.get('ptsc_session')?.value;
    if (action === 'staff-login') {
      const result = await app.auth.loginStaff(input, clientKey(request));
      if (token) await app.auth.logout(token);
      const response = json({ ok: true }); sessionCookie(response, result.token); return response;
    }
    const actor = token ? await app.auth.session(token) : null;
    if (action === 'logout') {
      if (token) await app.auth.logout(token);
      const response = json({ ok: true }); response.cookies.delete('ptsc_session'); return response;
    }
    if (action === 'renew') {
      const renewed = await app.auth.renew(token ?? ''); const response = json({ ok: true }); sessionCookie(response, renewed.token); return response;
    }
    if (action.startsWith('contact-') && !actor) throw new DomainError('UNAUTHENTICATED', 401);
    if (action === 'request' || action === 'contact-request') return json(await app.auth.request(input.email, area, clientKey(request), action === 'contact-request' ? actor! : undefined));
    if (action === 'verify' || action === 'contact-verify') {
      const result = await app.auth.verify(String(input.challengeId ?? ''), String(input.code ?? ''), clientKey(request), area, action === 'contact-verify' ? actor! : undefined);
      if ('token' in result) { const response = json({ ok: true }); sessionCookie(response, result.token); return response; }
      return json(result);
    }
    throw new DomainError('NOT_FOUND', 404);
  });
}
