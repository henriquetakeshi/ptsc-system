import type { Meeting, Teacher } from './model';

type Assignment = Pick<Meeting, 'teacherId' | 'participantTeacherIds' | 'teachingRule'>;
/** Canonical IDs decide attendance; short names are presentation only for the joint Friday rule. */
export function participantTeacherNames(meeting: Assignment, teachers: Pick<Teacher, 'id' | 'name'>[]) {
  const ids = meeting.participantTeacherIds ?? [meeting.teacherId];
  const rule = meeting.teachingRule;
  const ordered = rule ? [rule.primaryTeacherId, rule.secondaryTeacherId].filter(id => ids.includes(id)) : ids;
  return ordered.map(id => teachers.find(t => t.id === id)?.name ?? '').filter(Boolean)
    .map(name => rule?.jointOnly ? name.trim().split(/\s+/).slice(0, 2).join(' ') : name);
}

export function joinTeacherNames(names: string[], lang: 'pt' | 'en' = 'pt') {
  return names.join(lang === 'pt' ? ' e ' : ' and ');
}
