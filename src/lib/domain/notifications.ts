import type { Action, Delivery, Meeting, Student, Teacher } from './model';
import { displayDate, displayTime } from './time';
import { approvedInPersonVenue, MEETING_VENUE_PENDING } from './venue';
import { renderTemplate, type TemplateId } from './message-catalog';
import { participantKey } from './co-teaching';
import { joinTeacherNames, participantTeacherNames } from './teacher-names';

export function deliveryContent(action: Action, recipient: Delivery['recipient'], m: Meeting, s: Student, lead: Teacher, additional: Teacher[] = [], recipientTeacher = lead, templateId?: TemplateId) {
  const previous = m.history.at(-1)?.previous;
  const request = m.onlineRequest;
  const range = (start: string, end: string) => `${displayTime(start)} – ${displayTime(end)}`;
  const link = m.status === 'active' && m.format === 'online' ? m.meetUrl ?? 'Aguardando confirmação do Google Meet / Awaiting Google Meet confirmation' : '';
  const names = joinTeacherNames(participantTeacherNames({ ...m, participantTeacherIds: [lead, ...additional].map(t => t.id) }, [lead, ...additional]), recipient === 'teacher' ? 'en' : 'pt');
  const venue = approvedInPersonVenue(m.venueCampus ?? m.campus ?? s.campus) ?? MEETING_VENUE_PENDING;
  const ids = { book: ['T02', 'T03'], reschedule: ['T04', 'T05'], format: m.format === 'online' ? ['T06', 'T07'] : ['T08', 'T09'], cancel: ['T10', 'T11'] } as const;
  const id = templateId ?? (recipient === 'admin' ? 'T12' : ids[action][recipient === 'teacher' ? 1 : 0]) as TemplateId;
  return renderTemplate(id, {
    parent_name: m.contact.name.split(' ')[0], parent_full_name: m.contact.name, student_name: s.name,
    teacher_name: names, teacher_first_name: recipientTeacher.name.split(' ')[0], session: s.session,
    date: displayDate(m.start, 'pt'), date_en: displayDate(m.start, 'en'), time: range(m.start, m.end),
    format_pt: m.format === 'online' ? 'Online' : 'Presencial', format_en: m.format === 'online' ? 'Online' : 'In person',
    access_details_pt: m.format === 'in_person' ? `Local: ${venue.pt}` : `Link da reunião: ${link}`,
    access_details_en: id === 'T19' && !(m.participantTeacherIds ?? [m.teacherId]).includes(recipientTeacher.id) ? 'You are no longer assigned to attend this meeting. Please follow your updated teaching schedule.' : m.format === 'in_person' ? `Location: ${venue.en}` : `Meeting link: ${link}`, meet_link: link,
    previous_date: previous?.start ? displayDate(previous.start, 'pt') : 'Não disponível no registro anterior',
    previous_date_en: previous?.start ? displayDate(previous.start, 'en') : 'Not available in the previous record',
    previous_time: previous?.start && previous.end ? range(previous.start, previous.end) : '—',
    requested_date: request ? displayDate(request.start, 'pt') : '', requested_time: request ? range(request.start, request.end) : '', request_id: request?.id ?? '',
    cancellation_reason_or_not_provided: m.reason || 'Não informado', canceled_by_role: m.history.at(-1)?.actorRole === 'admin' ? 'Administração' : m.history.at(-1)?.actorRole === 'guardian' ? 'Responsável' : 'Usuário autorizado'
  });
}
export function messageText(action: Action, lang: 'pt' | 'en', m: Meeting, s: Student, t: Teacher, additional: Teacher[] = []) {
  return deliveryContent(action, lang === 'en' ? 'teacher' : 'guardian', m, s, t, additional).text;
}
export function buildDeliveries(action: Action, operationId: string, m: Meeting, s: Student, t: Teacher, adminEmails: string[], additional: Teacher[] = []): Delivery[] {
  const messages: Delivery[] = [];
  const add = (recipient: Delivery['recipient'], lang: 'pt' | 'en', email: string, phone?: string, consent = false, recipientTeacher?: Teacher) => {
    const content = deliveryContent(action, recipient, m, s, t, additional, recipientTeacher);
    const teacherId = recipientTeacher?.id;
    if (email) messages.push({ id: `${operationId}:${recipient}:${email}:email`, channel: 'email', recipient, language: lang, to: email, ...content, state: 'pending', ...(teacherId ? { teacherId } : {}) });
    if (phone && consent) messages.push({ id: `${operationId}:${recipient}${teacherId ? `:${teacherId}` : ''}:whatsapp`, channel: 'whatsapp', recipient, language: lang, to: phone, ...content, state: 'pending', ...(teacherId ? { teacherId } : {}) });
  };
  add('guardian', 'pt', m.contact.email, m.contact.phone, m.contact.whatsappConsent);
  for (const teacher of [t, ...additional]) add('teacher', 'en', teacher.email, teacher.phone, teacher.whatsappConsent, teacher);
  if (action === 'cancel') adminEmails.forEach(email => add('admin', 'pt', email));
  return messages;
}

export function buildRequestDeliveries(event: 'submit' | 'approve' | 'reject', operationId: string, m: Meeting, s: Student, t: Teacher, adminEmails: string[], additional: Teacher[] = []): Delivery[] {
  const contact = event === 'approve' ? m.contact : m.onlineRequest?.contact ?? m.contact;
  const request = m.onlineRequest;
  const context: Meeting = { ...m, contact, ...(event !== 'approve' && request ? { format: request.format ?? 'online', venueCampus: request.venueCampus } : {}) };
  const messages = buildDeliveries('book', operationId, context, s, t, [], additional).filter(d => event === 'approve' || d.recipient === 'guardian');
  if (event === 'submit') for (const email of adminEmails) messages.push({ id: `${operationId}:admin:${email}:email`, channel: 'email', recipient: 'admin', language: 'pt', to: email, text: '', state: 'pending' });
  return messages.map(d => ({ ...d, ...deliveryContent('book', d.recipient, context, s, t, additional, additional.find(t => t.id === d.teacherId) ?? t, event === 'submit' ? d.recipient === 'admin' ? 'T14' : 'T13' : event === 'reject' ? 'T17' : d.recipient === 'teacher' ? 'T16' : 'T15') }));
}

export function buildTeachingDeliveries(operationId: string, m: Meeting, s: Student, teachers: Teacher[], previous: string[]): Delivery[] {
  const assigned = teachers.filter(t => (m.participantTeacherIds ?? [m.teacherId]).includes(t.id));
  const notified = teachers.filter(t => previous.includes(t.id) || assigned.some(a => a.id === t.id));
  const messages = buildDeliveries('book', `${operationId}:participation:${m.id}:${m.revision}`, m, s, notified[0], [], notified.slice(1));
  return messages.map(d => ({ ...d, assignmentKey: participantKey(m), ...deliveryContent('book', d.recipient, m, s, assigned[0], assigned.slice(1), teachers.find(t => t.id === d.teacherId), d.recipient === 'teacher' ? 'T19' : 'T18') }));
}
