// Private child of test-redis.mjs; never a production worker or a business-data writer.
if (!process.send || !process.env.PTSC_REDIS_PROBE_ROOT) process.exit(1);
try {
  const root = process.env.PTSC_REDIS_PROBE_ROOT;
  const { RedisRestStore } = await import(new URL('src/lib/auth/store.mjs', root).href);
  const { RedisLockProvider } = await import(new URL('src/lib/integrations/locks.mjs', root).href);
  const { UncertainWriteError } = await import(new URL('src/lib/domain/model.mjs', root).href);
  const store = new RedisRestStore(process.env.REDIS_REST_URL, process.env.REDIS_REST_TOKEN), locks = new RedisLockProvider(store);
  let active = null, release;
  process.on('message', async message => {
    if (message?.type === 'release' && message.id === active) { release?.(); return; }
    if (message?.type !== 'run' || active || !['hold', 'complete', 'uncertain'].includes(message.mode) || !Array.isArray(message.resources) || !message.resources.length || message.resources.length > 3 || message.resources.some(key => !/^infra-probe:[a-f0-9-]{36}:(teacher|student):[a-z0-9-]+$/.test(key))) {
      process.send?.({ event: 'result', id: message?.id, ok: false, code: 'INVALID_PROBE_JOB' }); return;
    }
    active = message.id;
    try {
      await locks.run(message.resources, async () => {
        process.send?.({ event: 'entered', id: message.id, pid: process.pid });
        if (message.mode === 'hold') await new Promise(resolve => { release = resolve; });
        if (message.mode === 'uncertain') throw new UncertainWriteError();
      });
      process.send?.({ event: 'result', id: message.id, ok: true });
    } catch (error) {
      const code = ['BUSY', 'TRANSIENT_UNAVAILABLE', 'WRITE_UNCERTAIN'].includes(error?.code) ? error.code : 'PROBE_ERROR';
      process.send?.({ event: 'result', id: message.id, ok: false, code });
    } finally { active = null; release = undefined; }
  });
  process.send({ event: 'ready', pid: process.pid });
} catch { process.send?.({ event: 'startup_failed' }); process.exitCode = 1; }
