import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { DomainError } from './domain/model';
import { configuredAppOrigin } from './app-origin';
export function json(value: unknown, status = 200) { return NextResponse.json(value, { status, headers: { 'Cache-Control': 'no-store, private', Pragma: 'no-cache' } }); }
export async function safe(work: () => Promise<NextResponse>) {
  try { return await work(); }
  catch (error) {
    const retryAfter = error instanceof DomainError ? error.retryAfter : undefined;
    const response = json({ error: error instanceof DomainError ? error.code : 'SERVICE_UNAVAILABLE', ...(retryAfter ? { retryAfter } : {}) }, error instanceof DomainError ? error.status : 503);
    if (retryAfter) response.headers.set('Retry-After', String(retryAfter));
    return response;
  }
}
export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  const expected = configuredAppOrigin() || `${request.nextUrl.protocol}//${request.headers.get('host')}`;
  if (origin !== expected || request.headers.get('sec-fetch-site') === 'cross-site') throw new DomainError('FORBIDDEN', 403);
}
export function demoGuard(request: NextRequest, demo: boolean) {
  if (demo && !['localhost', '127.0.0.1', '[::1]'].includes(request.nextUrl.hostname)) throw new DomainError('DEMO_LOCAL_ONLY', 403);
}
export function clientKey(request: NextRequest) {
  // Forwarded headers may be used only behind a trusted proxy that overwrites client-supplied values.
  return process.env.TRUST_PROXY === 'true' ? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'shared' : 'shared';
}
export async function body(request: NextRequest) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new DomainError('VALIDATION', 422);
  const raw = await request.text(); if (raw.length > 16000) throw new DomainError('VALIDATION', 413);
  try { return JSON.parse(raw) as Record<string, unknown>; } catch { throw new DomainError('VALIDATION', 422); }
}
export function sessionCookie(response: NextResponse, token: string) { response.cookies.set('ptsc_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 7200 }); }
