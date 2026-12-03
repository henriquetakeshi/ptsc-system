import 'server-only';
import { DomainError, type Delivery, type MessageService } from '../domain/model';
export class UnconfiguredMessages implements MessageService {
  async send(): Promise<'failed'> { return 'failed'; }
  async otp(): Promise<void> { throw new DomainError('EMAIL_UNAVAILABLE', 503); }
}
export class WhatsAppGateway implements MessageService {
  constructor(private endpoint: string, private token: string, private senderId: string, private templatePt: string, private templateEn: string) { if (!endpoint.startsWith('https://')) throw new DomainError('CONFIGURATION', 503); }
  async send(m: Delivery) {
    const r = await fetch(this.endpoint, { method: 'POST', headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json', 'Idempotency-Key': m.id }, body: JSON.stringify({ senderId: this.senderId, to: m.to, template: m.language === 'pt' ? this.templatePt : this.templateEn, language: m.language === 'pt' ? 'pt_BR' : 'en', parameters: { text: m.text } }), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new DomainError('WHATSAPP_UNAVAILABLE', 503);
    const result = await r.json() as { accepted?: boolean; providerMessageId?: string };
    if (!result.accepted || !result.providerMessageId) throw new DomainError('WHATSAPP_UNAVAILABLE', 503);
    return { state: 'sent' as const, providerMessageId: result.providerMessageId };
  }
  async otp(): Promise<void> { throw new DomainError('FORBIDDEN', 403); }
}
