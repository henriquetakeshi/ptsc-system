import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const prefix = 'scrypt:32768:8:3:';
const pattern = /^scrypt:32768:8:3:([a-f0-9]{32}):([a-f0-9]{128})$/;
export function validStaffPasswordHash(value) { return typeof value === 'string' && pattern.test(value); }
function derive(password, salt) {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, key) => error ? reject(new Error('STAFF_PASSWORD_CONFIG')) : resolve(key));
  });
}
export async function hashStaffPassword(password) {
  const salt = randomBytes(16), key = await derive(password, salt);
  // Colons avoid dotenv's dollar-sign interpolation in .env.local.
  return `${prefix}${salt.toString('hex')}:${key.toString('hex')}`;
}
export async function verifyStaffPassword(password, encoded) {
  const match = pattern.exec(encoded);
  if (!match) throw new Error('STAFF_PASSWORD_CONFIG');
  const key = await derive(password, Buffer.from(match[1], 'hex'));
  return timingSafeEqual(key, Buffer.from(match[2], 'hex'));
}
