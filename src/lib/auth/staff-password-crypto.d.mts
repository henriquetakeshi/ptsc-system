export function validStaffPasswordHash(value: unknown): value is string;
export function hashStaffPassword(password: string): Promise<string>;
export function verifyStaffPassword(password: string, encoded: string): Promise<boolean>;
