import type { CalendarService, Delivery, MessageService } from '../domain/model';
export class DemoCalendar implements CalendarService {
  async sync() { return { state: 'demo' as const }; }
}
export class DemoMessages implements MessageService {
  async send(message: Delivery) { void message; return 'demo' as const; }
  async otp() { /* Code is returned only to a loopback development session by the API. */ }
}
