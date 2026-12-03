import templates from './message-templates.json';
import { DomainError } from './model';
export type TemplateId = keyof typeof templates;
export function renderTemplate(id: TemplateId, values: Record<string, string>) {
  if (!Object.hasOwn(templates, id)) throw new DomainError('MESSAGE_TEMPLATE', 503);
  const templateVariables: Record<string, string> = {};
  const fill = (source: string) => source.replace(/\{\{([a-z_]+)\}\}/g, (_, name: string) => {
    if (!Object.hasOwn(values, name)) throw new DomainError('MESSAGE_TEMPLATE', 503);
    templateVariables[name] = values[name];
    return values[name];
  });
  const subject = fill(templates[id].subject).replace(/[\r\n]+/g, ' ').slice(0, 250), text = fill(templates[id].text);
  // The two WhatsBoard T02 variants need a separate confirmed link column.
  if (id === 'T02' && Object.hasOwn(values, 'meet_link')) templateVariables.meet_link = values.meet_link;
  return { templateId: id, subject, text, templateVariables };
}
