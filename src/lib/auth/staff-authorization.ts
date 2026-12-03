import type { Role } from '../domain/model';

export async function resolveStaffIdentity(email: string, adminEmails: string[], teacherEmails: string[], teachers: () => Promise<{ id: string; email: string }[]>): Promise<{ role: Role; teacherId?: string } | null> {
  // One effective role: administration takes precedence, even if both lists contain the email.
  if (adminEmails.includes(email)) return { role: 'admin' };
  if (teacherEmails.includes(email)) {
    const matches = (await teachers()).filter(t => t.email === email);
    if (matches.length === 1) return { role: 'teacher', teacherId: matches[0].id };
  }
  return null;
}
