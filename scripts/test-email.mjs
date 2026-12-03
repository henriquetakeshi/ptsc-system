import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { resendIdempotencyKey, sendResendEmail } from '../src/lib/integrations/resend-client.mjs';

const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log('Usage: npm.cmd run email:test -- --to admin@school.example [--send]');
  console.log('Without --send: validate configuration only. With --send: send one non-OTP test email to a configured administrator.');
  process.exit(0);
}
try {
  const recipientIndex = args.indexOf('--to');
  if (recipientIndex < 0 || !args[recipientIndex + 1] || args.some((arg, index) => arg !== '--to' && arg !== '--send' && index !== recipientIndex + 1)) throw new Error('USAGE');
  nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  const to = args[recipientIndex + 1].trim().toLowerCase();
  const admins = (process.env.AUTHORIZED_ADMIN_EMAILS ?? '').split(',').map(value => value.trim().toLowerCase()).filter(Boolean);
  if (!admins.includes(to)) throw new Error('ADMIN_REQUIRED');
  const apiKey = process.env.RESEND_API_KEY ?? '', from = process.env.EMAIL_FROM ?? '';
  if (!apiKey.trim() || !from.trim() || /[\r\n]/.test(apiKey + from)) throw new Error('CONFIGURATION');
  if (!args.includes('--send')) {
    console.log('Configuration present; recipient authorized. No email sent. Add --send for the controlled delivery test.');
    process.exit(0);
  }
  const operationId = randomUUID(), at = new Date().toISOString();
  const providerMessageId = await sendResendEmail({ apiKey, from, to,
    subject: 'Homologação de e-mail · PTSC Joyful Village',
    text: 'Mensagem de teste de envio do PTSC Joyful Village pelo Resend.\n\nEsta mensagem não contém um código de acesso e não inicia uma sessão ou agendamento.',
    idempotencyKey: resendIdempotencyKey(`homologation:${operationId}`)
  });
  const directory = new URL('../.tmp/email-homologation/', import.meta.url);
  await mkdir(directory, { recursive: true });
  const receipt = new URL(`${operationId}.json`, directory);
  await writeFile(receipt, JSON.stringify({ operationId, at, to, provider: 'resend', providerMessageId, status: 'accepted' }, null, 2), 'utf8');
  console.log(`Accepted by Resend. Receipt: ${providerMessageId}`);
  console.log(`Evidence saved in .tmp/email-homologation/${operationId}.json. Check actual arrival in the recipient mailbox.`);
} catch (error) {
  const code = error instanceof Error ? error.message : '';
  const messages = {
    USAGE: 'Use --to <authorized administrator> and optionally --send. See --help.',
    ADMIN_REQUIRED: 'Recipient must belong to AUTHORIZED_ADMIN_EMAILS.',
    CONFIGURATION: 'Configure RESEND_API_KEY and EMAIL_FROM in the server environment or .env.local.'
  };
  console.error(messages[code] ?? 'Test not confirmed. Check the Resend dashboard before trying again; there is no automatic resend.');
  process.exitCode = 1;
}
