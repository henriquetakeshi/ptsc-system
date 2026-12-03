export const OTP_POLICY = {
  digits: 6,
  maxSends: 3,
  windowSeconds: 3600,
  cooldownSeconds: 5 * 60,
  maxAttempts: 3,
  expiresSeconds: 5 * 60
} as const;
