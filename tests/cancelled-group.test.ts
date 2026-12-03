import { describe, expect, it, vi } from 'vitest';
import { demoFixture } from '@/lib/demo/repository';
import { UncertainWriteError } from '@/lib/domain/model';
import { MondayApiRepository, MondayClient, mondayConfigSchema } from '@/lib/integrations/monday';
import { decodeRecord } from '@/lib/integrations/monday-record';
import example from '../docs/monday-schema.example.json';

function fixture(group?: string, cancelledGroupId: string | undefined = 'cancelled-history') {
  const config = mondayConfigSchema.parse({ ...example, cancelledGroupId });
  const client = new MondayClient('test-only', 'TEST_VERSION');
  const meeting = { ...demoFixture().meetings[0], status: 'cancelled' as const };
  vi.spyOn(client, 'items').mockImplementation(async board => board === config.teachersBoard
    ? [{ id: meeting.teacherId, name: 'Test teacher', column_values: [] }]
    : board === config.studentBoards[0].id ? [{ id: meeting.studentId, name: 'Test student', column_values: [] }] : []);
  const query = vi.spyOn(client, 'query').mockImplementation(async text => text.includes('move_item_to_group')
    ? { move_item_to_group: { id: meeting.id, group: { id: cancelledGroupId } } }
    : { change_multiple_column_values: { id: meeting.id, ...(group ? { group: { id: group } } : {}) } });
  return { config, client, meeting, query, repo: new MondayApiRepository(client, config) };
}

describe('Monday cancellation history group', () => {
  it('preserves the official cancelled record and moves the same item out of its session', async () => {
    const { repo, meeting, config, query } = fixture('active-session');
    expect(await repo.save(meeting, false)).toEqual({ ...meeting, campus: 'Park Way' });
    expect(query).toHaveBeenCalledTimes(2);
    const values = JSON.parse(query.mock.calls[0][1].values as string);
    expect(decodeRecord(config.recordColumns.map(id => values[id].text))).toEqual({ ...meeting, campus: 'Park Way' });
    expect(query.mock.calls[1][1]).toEqual({ item: meeting.id, group: 'cancelled-history' });
    expect(query.mock.calls.every(call => !/delete_item|archive_item|create_item/.test(call[0]))).toBe(true);
  });
  it('does not move an already sorted item during later checkpoints', async () => {
    const { repo, meeting, query } = fixture('cancelled-history');
    await repo.save(meeting, false);
    expect(query).toHaveBeenCalledTimes(1);
  });
  it('routes a reactivated record back to its academic session', async () => {
    const { repo, meeting, config, query } = fixture('cancelled-history');
    query.mockResolvedValueOnce({ change_multiple_column_values: { id: meeting.id, group: { id: 'cancelled-history' } } })
      .mockResolvedValueOnce({ move_item_to_group: { id: meeting.id, group: { id: config.groups.MWM } } });
    await repo.save({ ...meeting, status: 'active' }, false);
    expect(query.mock.calls[1][1]).toEqual({ item: meeting.id, group: config.groups.MWM });
  });
  it('keeps existing configurations compatible when no history group is configured', async () => {
    const { config, client, meeting, query } = fixture('active-session');
    delete config.cancelledGroupId;
    await new MondayApiRepository(client, config).save(meeting, false);
    expect(query).toHaveBeenCalledTimes(1);
  });
  it('rejects a history group that collides with an active session before any I/O', () => {
    const { config, client, query } = fixture('active-session');
    config.cancelledGroupId = config.groups.MWM;
    expect(() => new MondayApiRepository(client, config)).toThrow('MONDAY_SCHEMA');
    expect(query).not.toHaveBeenCalled();
  });
  it('retains uncertain-write semantics if movement times out after saving the cancellation', async () => {
    const { repo, meeting, query } = fixture('active-session');
    query.mockResolvedValueOnce({ change_multiple_column_values: { id: meeting.id, group: { id: 'active-session' } } })
      .mockRejectedValueOnce(new UncertainWriteError());
    await expect(repo.save(meeting, false)).rejects.toBeInstanceOf(UncertainWriteError);
    expect(query).toHaveBeenCalledTimes(2);
  });
  it.each(['missing-group', 'wrong-move'])('does not report success with an incomplete provider response: %s', async scenario => {
    const { repo, meeting, query } = fixture('active-session');
    if (scenario === 'missing-group') query.mockResolvedValueOnce({ change_multiple_column_values: { id: meeting.id } });
    else query.mockResolvedValueOnce({ change_multiple_column_values: { id: meeting.id, group: { id: 'active-session' } } })
      .mockResolvedValueOnce({ move_item_to_group: { id: meeting.id, group: { id: 'wrong-group' } } });
    await expect(repo.save(meeting, false)).rejects.toBeInstanceOf(UncertainWriteError);
  });
});
