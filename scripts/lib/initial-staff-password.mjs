/** Provision a blank credential once; a configured role password is fixed. */
export function initialStaffPasswordEnvironment(original, key, hash) {
  if (!['STAFF_ADMIN_PASSWORD_HASH', 'STAFF_TEACHER_PASSWORD_HASH'].includes(key)) throw new Error('STAFF_PASSWORD_KEY');
  const expression = new RegExp(`^([\\t ]*(?:export[\\t ]+)?${key}[\\t ]*=[\\t ]*)([^\\r\\n]*)`, 'gm');
  const matches = [...original.matchAll(expression)];
  if (matches.length > 1) throw new Error('DUPLICATE_CONFIGURATION');
  const value = matches[0]?.[2].trim().replace(/^(['"])(.*)\1$/, '$2').trim() ?? '';
  if (value) throw new Error('STAFF_PASSWORD_FIXED');
  if (!hash) return original;
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  return matches.length ? original.replace(expression, (_match, prefix) => prefix + hash) : original + (original && !original.endsWith('\n') ? newline : '') + `${key}=${hash}${newline}`;
}
