import { afterEach, describe, expect, it, vi } from 'vitest';
import { ResendMessages } from '@/lib/integrations/resend';
import { AuthService } from '@/lib/auth/auth';
import { MemoryStore } from '@/lib/auth/store';
import type { Delivery } from '@/lib/domain/model';

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const service = () => new ResendMessages('re_test-secret', 'Joyful Village <ptsc@example.test>');
const receipt = () => new Response(JSON.stringify({ id: 'provider-receipt' }), { status: 200 });
const message: Delivery = { id: 'operation:guardian:family@example.test:email', channel: 'email', recipient: 'guardian', language: 'pt', to: 'family@example.test', text: 'Agendamento confirmado · Joyful Village', state: 'pending' };

describe('Resend direct integration', () => {
  it('uses the official API, preserves notification content and requires a receipt', async () => {
    const fetcher = vi.fn().mockResolvedValue(receipt()); vi.stubGlobal('fetch', fetcher);
    expect(await service().send(message)).toEqual({ state: 'sent', providerMessageId: 'provider-receipt' });
    const [url, request] = fetcher.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(request.headers.Authorization).toBe('Bearer re_test-secret');
    expect(request.redirect).toBe('error');
    expect(JSON.parse(request.body)).toEqual({ from: 'Joyful Village <ptsc@example.test>', to: [message.to], subject: 'PTSC · Joyful Village', text: message.text });
    expect(request.headers['Idempotency-Key']).toMatch(/^ptsc-[a-f0-9]{64}$/);
    expect(request.headers['Idempotency-Key']).not.toContain(message.to);
  });
  it('retains the same opaque key for a retry and separates recipients and operations', async () => {
    const fetcher = vi.fn().mockImplementation(async () => receipt()); vi.stubGlobal('fetch', fetcher);
    const email = service();
    await email.send(message); await email.send(message);
    await email.send({ ...message, id: 'another-operation:guardian:email' });
    await email.send({ ...message, id: 'operation:teacher:email', to: 'teacher@example.test', language: 'en', text: 'Booking confirmed' });
    const keys = fetcher.mock.calls.map(call => call[1].headers['Idempotency-Key']);
    expect(keys[0]).toBe(keys[1]); expect(new Set(keys).size).toBe(3);
    expect(JSON.parse(fetcher.mock.calls[3][1].body).text).toBe('Booking confirmed');
  });
  it.each(['pt', 'en'] as const)('renders an actual %s OTP email without a provider template dependency', async language => {
    const fetcher = vi.fn().mockResolvedValue(receipt()); vi.stubGlobal('fetch', fetcher);
    await service().otp('admin@example.test', '123456', 'same-challenge', language);
    const body = JSON.parse(fetcher.mock.calls[0][1].body);
    expect(body.text).toContain('123456');
    expect(body.subject).not.toContain('123456');
    expect(body.text).toContain(language === 'pt' ? '5 minutos' : '5 minutes');
    expect(body.text).toContain(language === 'pt' ? 'apenas uma vez' : 'only be used once');
    expect(body.text).not.toMatch(/see you soon/i);
    expect(body.template).toBeUndefined(); expect(body.code).toBeUndefined();
  });
  it('separates different OTP requests in inbox threads without changing a retry payload or exposing its challenge', async () => {
    const fetcher = vi.fn().mockImplementation(async () => receipt()); vi.stubGlobal('fetch', fetcher);
    const email = service();
    await email.otp('parent@example.test', '123456', 'first-private-challenge');
    await email.otp('parent@example.test', '123456', 'first-private-challenge');
    await email.otp('parent@example.test', '654321', 'second-private-challenge');
    const sent = fetcher.mock.calls.map(c => ({ body: JSON.parse(c[1].body), key: c[1].headers['Idempotency-Key'] }));
    expect(sent[0]).toEqual(sent[1]);
    expect(sent[0].body.subject).not.toBe(sent[2].body.subject);
    for (const item of sent) expect(item.body.subject).not.toMatch(/123456|654321|private-challenge/);
    expect(sent[0].body.text).not.toContain('See you soon');
  });
  it('sends only once for concurrent normalized emails across independent authentication instances', async () => {
    const fetcher = vi.fn().mockResolvedValue(receipt()); vi.stubGlobal('fetch', fetcher);
    const store = new MemoryStore();
    const instance = () => new AuthService(store, 'shared-synthetic-secret-for-concurrency', service(), async () => ({ role: 'guardian' }), false);
    const results = await Promise.allSettled(['PARENT@example.test', 'parent@example.test', ' parent@example.test '].map((address, i) => instance().request(address, 'guardian', `synthetic-origin-${i}`)));
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter(r => r.status === 'rejected').every(r => r.reason.code === 'RATE_LIMIT')).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it.each([401, 403, 429])('keeps an explicitly rejected notification retryable on provider status %s', async status => {
    const fetcher = vi.fn().mockResolvedValue(new Response('sensitive provider body', { status })); vi.stubGlobal('fetch', fetcher);
    expect(await service().send(message)).toBe('failed');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('retains uncertainty on a server failure without an acceptance receipt', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('sensitive provider body', { status: 500 })); vi.stubGlobal('fetch', fetcher);
    await expect(service().send(message)).rejects.toMatchObject({ code: 'EMAIL_UNAVAILABLE' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('defers before dispatch if the shared sender quota cannot be reserved', async () => {
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    const email = new ResendMessages('synthetic', 'School <school@example.test>', async () => { throw new Error('quota unavailable'); });
    expect(await email.send(message)).toBe('failed'); expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([{}, null, { id: 123 }, { id: ' ' }])('rejects success responses without a valid provider receipt: %j', async payload => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 })));
    await expect(service().send(message)).rejects.toMatchObject({ code: 'EMAIL_UNAVAILABLE' });
  });
  it('does not leak transport errors and never retries an ambiguous send', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('secret or OTP inside network error')); vi.stubGlobal('fetch', fetcher);
    await expect(service().send(message)).rejects.toMatchObject({ code: 'EMAIL_UNAVAILABLE', message: 'EMAIL_UNAVAILABLE' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('rejects missing credentials, unsafe sender headers and invalid OTP before contacting the provider', async () => {
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    expect(() => new ResendMessages('', 'school@example.test')).toThrow('CONFIGURATION');
    expect(() => new ResendMessages('key', '')).toThrow('CONFIGURATION');
    expect(() => new ResendMessages('key', 'school@example.test\r\nBcc: somebody@example.test')).toThrow('CONFIGURATION');
    await expect(service().otp('admin@example.test', 'wrong')).rejects.toMatchObject({ code: 'VALIDATION' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('delivers a real-mode OTP through the adapter and keeps the code out of the API response', async () => {
    const fetcher = vi.fn().mockResolvedValue(receipt()); vi.stubGlobal('fetch', fetcher);
    const auth = new AuthService(new MemoryStore(), 'long-test-secret-for-resend-integration', service(), async (address, area) => area === 'guardian' && address === 'parent@example.test' ? { role: 'guardian' } : null, false);
    const challenge = await auth.request('PARENT@example.test', 'guardian', 'test-ip');
    expect(challenge).not.toHaveProperty('demoCode');
    const text = JSON.parse(fetcher.mock.calls[0][1].body).text as string;
    const code = text.match(/\b[0-9]{6}\b/)![0];
    const verified = await auth.verify(challenge.challengeId, code, 'test-ip', 'guardian');
    expect('actor' in verified && verified.actor.role).toBe('guardian');
    await auth.request('outsider@example.test', 'guardian', 'test-ip');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
