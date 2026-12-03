import { createHash } from 'node:crypto';

export class ResendRejectedError extends Error {
  /** @param {number} status */
  constructor(status) { super('EMAIL_UNAVAILABLE'); this.status = status; }
}

/** @param {string} identity */
export function resendIdempotencyKey(identity) {
  // Fixed length, with no recipient address in the provider's request headers.
  return `ptsc-${createHash('sha256').update(identity).digest('hex')}`;
}

/**
 * Shared server transport for the application and the isolated email test.
 * @param {{apiKey: string, from: string, to: string, subject: string, text: string, idempotencyKey: string}} message
 * @returns {Promise<string>} Provider acceptance receipt, not delivery confirmation.
 */
export async function sendResendEmail(message) {
  if (!message.apiKey?.trim() || !message.from?.trim() || /[\r\n]/.test(message.apiKey + message.from)) throw new Error('CONFIGURATION');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${message.apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': message.idempotencyKey },
      body: JSON.stringify({ from: message.from, to: [message.to], subject: message.subject, text: message.text }),
      signal: AbortSignal.timeout(15000), redirect: 'error', cache: 'no-store'
    });
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500 && ![408, 409].includes(response.status)) throw new ResendRejectedError(response.status);
      throw new Error('EMAIL_UNAVAILABLE');
    }
    const result = await response.json();
    if (!result || typeof result.id !== 'string' || !result.id.trim() || result.id.length > 256) throw new Error('EMAIL_UNAVAILABLE');
    return result.id;
  } catch (error) {
    if (error instanceof ResendRejectedError) throw error;
    // Never propagate provider payloads, credentials or OTP content to logs/UI.
    throw new Error('EMAIL_UNAVAILABLE');
  }
}
