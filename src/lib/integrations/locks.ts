import { randomUUID } from 'node:crypto';
import { DomainError, UncertainWriteError, type ReservationLockProvider } from '../domain/model';
import type { TransientStore } from '../auth/store';
export class MemoryLockProvider implements ReservationLockProvider {
  private queue: Promise<unknown> = Promise.resolve();
  run<T>(_keys: string[], work: () => Promise<T>): Promise<T> {
    const result = this.queue.then(work, work); this.queue = result.catch(() => {}); return result;
  }
}
export class RedisLockProvider implements ReservationLockProvider {
  constructor(private store: TransientStore) {}
  async run<T>(keys: string[], work: () => Promise<T>) {
    const token = randomUUID(), sorted = [...new Set(keys)].sort().map(k => `ptsc:lock:${k}`);
    const acquired = await this.store.eval<number>("for i,k in ipairs(KEYS) do if redis.call('EXISTS',k)==1 then return 0 end end for i,k in ipairs(KEYS) do redis.call('SET',k,ARGV[1]) end return 1", sorted, [token]);
    if (!acquired) throw new DomainError('BUSY', 409);
    let uncertain = false;
    try { return await work(); }
    catch (e) { uncertain = e instanceof UncertainWriteError; throw e; }
    finally {
      // No expiring lease: a paused worker must never write after another owner acquires the lock.
      // Crashes and ambiguous Monday writes quarantine these keys until audited recovery.
      if (!uncertain) await this.store.eval("for i,k in ipairs(KEYS) do if redis.call('GET',k)==ARGV[1] then redis.call('DEL',k) end end return 1", sorted, [token]);
    }
  }
}
