import 'server-only';
import { createHash, randomUUID } from 'node:crypto';
import { OTP_POLICY } from '../auth/policy';
import { DomainError, type Delivery, type MessageService } from '../domain/model';
import { resendIdempotencyKey, sendResendEmail, ResendRejectedError } from './resend-client.mjs';
import { renderTemplate } from '../domain/message-catalog';

const otpText = {
  pt: { subject: 'Seu código de acesso · PTSC Joyful Village', code: 'Seu código de acesso ao PTSC Joyful Village é', expires: 'Este código vale por 5 minutos e pode ser usado uma única vez.', ignore: 'Se você não solicitou este código, desconsidere esta mensagem.' },
  en: { subject: 'Your access code · PTSC Joyful Village', code: 'Your PTSC Joyful Village access code is', expires: 'This code expires in 5 minutes and can only be used once.', ignore: 'If you did not request this code, please ignore this message.' }
};

export class ResendMessages implements MessageService {
  constructor(private apiKey: string, private from: string, private permit?: () => Promise<void>) {
    if (!apiKey?.trim() || !from?.trim() || /[\r\n]/.test(apiKey + from)) throw new DomainError('CONFIGURATION', 503);
  }
  private async sendEmail(to: string, subject: string, text: string, identity: string) {
    return sendResendEmail({ apiKey: this.apiKey, from: this.from, to, subject, text, idempotencyKey: resendIdempotencyKey(identity) });
  }
  async send(message: Delivery) {
    let dispatchStarted = false;
    try {
      await this.permit?.(); dispatchStarted = true;
      const providerMessageId = await this.sendEmail(message.to, message.subject ?? 'PTSC · Joyful Village', message.text, `delivery:${message.id}`);
      return { state: 'sent' as const, providerMessageId };
    } catch (error) {
      if (!dispatchStarted || error instanceof ResendRejectedError) return 'failed' as const;
      throw new DomainError('EMAIL_UNAVAILABLE', 503);
    }
  }
  async otp(email: string, code: string, challengeId: string = randomUUID(), language: 'pt' | 'en' = 'pt') {
    if (!new RegExp(`^[0-9]{${OTP_POLICY.digits}}$`).test(code)) throw new DomainError('VALIDATION', 422);
    const t = otpText[language];
    const message = language === 'pt' ? renderTemplate('T01', { otp_code: code }) : { subject: t.subject, text: `${t.code}: ${code}\n\n${t.expires}\n${t.ignore}` };
    // A public reference separates old codes in inbox threads. It is not the OTP or challenge token.
    // Keep it stable for the same challenge so a transport retry retains the exact payload.
    const reference = createHash('sha256').update(challengeId).digest('hex').slice(0, 10).toUpperCase();
    try { await this.permit?.(); await this.sendEmail(email, `${message.subject} · ${reference}`, message.text, `otp:${challengeId}`); }
    catch { throw new DomainError('EMAIL_UNAVAILABLE', 503); }
  }
}
