import { afterEach, expect, it, vi } from 'vitest';
import spanish from '../public/_locales/es/messages.json';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../src/lib/storage';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('updates the toolbar and waits for a pending language switch before a timed job step', async () => {
  vi.useFakeTimers();
  const { startJob } = await import('../src/lib/jobEngine');
  const data: Record<string, unknown> = { [STORAGE_KEYS.settings]: DEFAULT_SETTINGS };
  const local = {
    get: async () => ({ ...data }),
    set: async (changes: Record<string, unknown>) => {
      Object.assign(data, changes);
    },
    remove: vi.fn(),
  };
  await startJob(
    {
      action: 'subscribe',
      channels: [
        { channelId: '@one', title: 'One' },
        { channelId: '@two', title: 'Two' },
      ],
      bellSync: 'keep-default',
      pacing: {
        preset: 'custom',
        minDelayMs: 500,
        maxDelayMs: 500,
        batchPauseEvery: 0,
        batchPauseMs: 0,
      },
    },
    { storage: local },
  );

  const changed = vi.fn();
  const setTitle = vi.fn();
  const notify = vi.fn();
  const event = { addListener: vi.fn() };
  vi.stubGlobal('defineBackground', (init: () => void) => init());
  vi.stubGlobal('chrome', {
    runtime: { onInstalled: event, onMessage: event, getURL: (path: string) => path },
    storage: { local, onChanged: { addListener: changed } },
    action: { setTitle, setBadgeText: vi.fn(), setBadgeBackgroundColor: vi.fn(), onClicked: event },
    alarms: { onAlarm: event, clear: vi.fn() },
    tabs: { query: async () => [] },
    notifications: { create: notify },
  });
  const catalog = Promise.withResolvers<Response>();
  vi.stubGlobal('fetch', () => catalog.promise);
  await import('../entrypoints/background');
  await vi.advanceTimersByTimeAsync(0);
  expect(setTitle).toHaveBeenCalledWith({ title: 'Open SubCaravan' });
  expect(data[STORAGE_KEYS.activeJob]).toMatchObject({ cursor: 1, status: 'running' });

  function switchLanguage(language: string) {
    data[STORAGE_KEYS.settings] = { ...DEFAULT_SETTINGS, language };
    changed.mock.calls[0]![0]({ [STORAGE_KEYS.settings]: {} }, 'local');
  }
  switchLanguage('es');
  await vi.advanceTimersByTimeAsync(500);
  expect(notify).not.toHaveBeenCalled();
  catalog.resolve(Response.json(spanish));
  await vi.advanceTimersByTimeAsync(0);
  expect(setTitle).toHaveBeenLastCalledWith({ title: spanish.actionTitle.message });
  expect(notify).toHaveBeenCalledWith(
    expect.objectContaining({ title: spanish.completeTitle.message }),
  );
  expect(data[STORAGE_KEYS.activeJob]).toMatchObject({ cursor: 2, status: 'completed' });
  switchLanguage('auto');
  await vi.advanceTimersByTimeAsync(0);
  expect(setTitle).toHaveBeenLastCalledWith({ title: 'Open SubCaravan' });
});
