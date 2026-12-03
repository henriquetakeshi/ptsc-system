import { createHash } from 'node:crypto';
import catalog from './whatsboard-catalog.json';
import templates from './message-templates.json';
import { DomainError, type Delivery } from './model';
import { renderTemplate, type TemplateId } from './message-catalog';
import { phoneSchema } from './validation';

export function whatsBoardPayload(message: Delivery) {
  const variables = message.templateVariables;
  if (message.channel !== 'whatsapp' || !variables || !message.templateId || message.templateId === 'T01' || !Object.hasOwn(templates, message.templateId)) throw new DomainError('WHATSBOARD_TEMPLATE', 503);
  const id = message.templateId as TemplateId;
  const rendered = renderTemplate(id, variables);
  if (rendered.text !== message.text) throw new DomainError('WHATSBOARD_PAYLOAD_CHANGED', 409);
  const entry = catalog.templates.find(entry => entry.id === id && (!('variant' in entry) || entry.variant === (variables.format_pt === 'Online' ? 'online' : 'in_person')));
  if (!entry || entry.recipient !== message.recipient || message.language !== (message.recipient === 'teacher' ? 'en' : 'pt')) throw new DomainError('WHATSBOARD_TEMPLATE', 503);
  const phone = phoneSchema.parse(message.to);
  const online = variables.format_pt === 'Online' || variables.format_en === 'Online' || ['T06', 'T07', 'T15', 'T16'].includes(id);
  const removed = id === 'T19' && variables.access_details_en?.startsWith('You are no longer assigned to attend this meeting.');
  if (online && !removed && !['T10', 'T11', 'T12', 'T13', 'T14', 'T17'].includes(id)) {
    const link = variables.meet_link || /https:\/\/meet\.google\.com\/[a-z-]+$/.exec(variables.access_details_pt || variables.access_details_en || '')?.[0];
    if (!/^https:\/\/meet\.google\.com\/[a-z-]+$/.test(link ?? '')) throw new DomainError('WHATSBOARD_WAIT_MEET', 503);
  }
  const values = Object.fromEntries(Object.keys(catalog.variables).map(key => [catalog.columns[key as keyof typeof catalog.columns], variables[key] ?? '']));
  const bodyTemplate = templates[id].text.replace(/\{\{([a-z_]+)\}\}/g, (_, key: string) => {
    const override = 'overrides' in entry ? (entry.overrides as Record<string, string>)[key] : undefined;
    if (override !== undefined) return override;
    return '{{' + catalog.variables[key as keyof typeof catalog.variables] + '}}';
  });
  const actualBody = bodyTemplate.replace(/\{\{([^}]+)\}\}/g, (_, title: string) => {
    const key = Object.keys(catalog.variables).find(key => catalog.variables[key as keyof typeof catalog.variables] === title)!;
    if (!key || !Object.hasOwn(variables, key)) throw new DomainError('WHATSBOARD_TEMPLATE', 503);
    return variables[key];
  });
  if (actualBody !== message.text) throw new DomainError('WHATSBOARD_PAYLOAD_CHANGED', 409);
  const canonical = JSON.stringify({ id: message.id, to: phone, template: entry.name, recipient: message.recipient, teacherId: message.teacherId ?? '', text: message.text, variables: Object.fromEntries(Object.entries(variables).sort(([a], [b]) => a.localeCompare(b))) });
  return { values, phone, templateName: entry.name, hash: createHash('sha256').update(canonical).digest('hex') };
}
