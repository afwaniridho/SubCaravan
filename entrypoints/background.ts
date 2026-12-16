import { accountTitle, channelCount, formatError, t } from '../src/lib/i18n';
import {
  ALARM_COOLDOWN,
  ALARM_WATCHDOG,
  type AlarmScheduleOptions,
  cancelJob,
  type ExecuteItemResult,
  type JobEngineDeps,
  pauseJob,
  processNextJobItem,
  resumeJob,
  retryFailedItems,
  startJob,
} from '../src/lib/jobEngine';
import { startSettingsSync } from '../src/lib/settingsSync';
import {
  createSnapshotObject,
  getActiveJob,
  STORAGE_KEYS,
  saveSnapshot,
  updateSettings,
} from '../src/lib/storage';
import type {
  AccountIdentity,
  AdapterErrorCode,
  BridgeRequest,
  BridgeResponse,
  ChannelRecord,
  ErrorDetail,
  ExtensionMessage,
  ExtensionResponse,
} from '../src/lib/types';

let loopTimer: ReturnType<typeof setTimeout> | null = null;
let stepInFlight = false;

// Keep the key for live UI updates and the localized text for message consumers.
function commandFailure({ errorKey, errorArg, code }: ErrorDetail & { code?: AdapterErrorCode }) {
  return {
    ok: false,
    code,
    errorKey,
    errorArg,
    error: formatError({ errorKey, errorArg }),
  } satisfies ExtensionResponse;
}

async function findYouTubeTab(): Promise<chrome.tabs.Tab | null> {
  const activeMatches = await chrome.tabs.query({
    url: 'https://www.youtube.com/*',
    active: true,
    currentWindow: true,
  });
  if (activeMatches[0]?.id) return activeMatches[0];

  const allMatches = await chrome.tabs.query({ url: 'https://www.youtube.com/*' });
  return allMatches.find((t) => typeof t.id === 'number') ?? null;
}

async function sendBridgeMessage<T>(
  tabId: number,
  request: BridgeRequest,
): Promise<BridgeResponse<T>> {
  try {
    const res = (await chrome.tabs.sendMessage(tabId, request)) as BridgeResponse<T> | undefined;
    if (!res) {
      return {
        ok: false,
        code: 'NETWORK',
        errorKey: 'errConnect',
      };
    }
    return res;
  } catch {
    return {
      ok: false,
      code: 'NETWORK',
      errorKey: 'errConnect',
    };
  }
}

async function updateBadge(text: string, color?: string): Promise<void> {
  try {
    await chrome.action.setBadgeText({ text });
    if (color) {
      await chrome.action.setBadgeBackgroundColor({ color });
    }
  } catch {
    // Ignore badge errors in contexts without action support
  }
}

async function sendNotification(title: string, message: string): Promise<void> {
  try {
    await chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon-128.png'),
      title,
      message,
    });
  } catch {
    // Ignore notification errors if disabled by OS
  }
}

async function scheduleAlarm(name: string, options: AlarmScheduleOptions): Promise<void> {
  await chrome.alarms.create(name, options);
}

async function clearAlarm(name: string): Promise<void> {
  await chrome.alarms.clear(name);
}

function createEngineDeps(): JobEngineDeps {
  return {
    onBadgeUpdate: updateBadge,
    onNotify: sendNotification,
    onScheduleAlarm: scheduleAlarm,
    onClearAlarm: clearAlarm,
    async executeItem({
      action,
      channel,
      bellSync,
      preferDomFallback,
    }): Promise<ExecuteItemResult> {
      const tab = await findYouTubeTab();
      if (!tab?.id) {
        return {
          ok: false,
          errorCode: 'NO_YOUTUBE_TAB',
          errorDetail: { errorKey: 'errTarget' },
        };
      }

      const res = await sendBridgeMessage<{ skipped?: boolean; resolvedChannelId?: string }>(
        tab.id,
        {
          kind: 'EXECUTE_SUBSCRIPTION',
          action,
          channel,
          bellSync,
          preferDomFallback,
        },
      );

      if (res.ok) {
        return {
          ok: true,
          skipped: res.data?.skipped,
          resolvedChannelId: res.data?.resolvedChannelId,
          usedFallback: res.usedFallback,
        };
      }

      return {
        ok: false,
        errorCode: res.code,
        errorDetail: { errorKey: res.errorKey, errorArg: res.errorArg },
      };
    },
  };
}

function clearLoopTimer(): void {
  if (loopTimer !== null) {
    clearTimeout(loopTimer);
    loopTimer = null;
  }
}

export default defineBackground(() => {
  let toolbarTitle: string | undefined;
  const settings = startSettingsSync(async () => {
    const title = t('actionTitle');
    if (title === toolbarTitle) return;
    try {
      await chrome.action.setTitle({ title });
      toolbarTitle = title;
    } catch {
      // Keep the manifest title if the browser cannot update the action.
    }
  });

  async function runJobLoopStep(): Promise<void> {
    if (stepInFlight) return;
    stepInFlight = true;
    clearLoopTimer();

    try {
      await settings.ready();
      const outcome = await processNextJobItem(createEngineDeps());
      if (outcome.shouldContinue && outcome.nextDelayMs > 0) {
        loopTimer = setTimeout(() => {
          void runJobLoopStep();
        }, outcome.nextDelayMs);
      }
    } finally {
      stepInFlight = false;
    }
  }

  chrome.runtime.onInstalled.addListener(async (details) => {
    try {
      await chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true });
    } catch {
      // Side panel API unavailable in Firefox
    }
    const existing = await chrome.storage.local.get(STORAGE_KEYS.settings);
    if (!existing[STORAGE_KEYS.settings]) {
      await updateSettings({});
    }
    if (details.reason === 'install') {
      try {
        await chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') });
      } catch {
        // Ignore tab creation failures during headless installs
      }
    }
  });

  if (typeof chrome.sidePanel?.setPanelBehavior === 'function') {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }

  chrome.action.onClicked.addListener(async (tab) => {
    try {
      if (chrome.sidePanel?.open && tab.windowId !== undefined) {
        await chrome.sidePanel.open({ windowId: tab.windowId });
        return;
      }
      const browserApi = (
        globalThis as { browser?: { sidebarAction?: { open?: () => Promise<void> } } }
      ).browser;
      await browserApi?.sidebarAction?.open?.();
    } catch {
      await chrome.tabs.create({ url: chrome.runtime.getURL('workspace.html') });
    }
  });

  chrome.alarms.onAlarm.addListener(async (alarm) => {
    await settings.ready();
    if (alarm.name === ALARM_WATCHDOG) {
      const job = await getActiveJob();
      if (job?.status === 'running' && !stepInFlight && loopTimer === null) {
        void runJobLoopStep();
      }
    } else if (alarm.name === ALARM_COOLDOWN) {
      const job = await getActiveJob();
      if (job?.status === 'rate_limited') {
        await sendNotification(t('readyTitle'), t('readyBody'));
        await updateBadge('✓', '#10B981');
      }
    }
  });

  chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
    if (!message || typeof message !== 'object' || !('type' in message)) {
      return false;
    }

    // Ignore progress broadcast messages intended for UI listeners
    if ((message as { type: string }).type === 'CAPTURE_PROGRESS') {
      return false;
    }

    (async () => {
      try {
        await settings.ready();
        switch (message.type) {
          case 'DETECT_ACCOUNT': {
            const tab = await findYouTubeTab();
            if (!tab?.id) {
              sendResponse(commandFailure({ code: 'NO_YOUTUBE_TAB', errorKey: 'errNoTab' }));
              return;
            }
            const res = await sendBridgeMessage<AccountIdentity>(tab.id, {
              kind: 'DETECT_ACCOUNT',
            });
            if (res.ok) {
              sendResponse({
                ok: true,
                data: res.data,
              } satisfies ExtensionResponse<AccountIdentity>);
            } else {
              sendResponse(commandFailure(res));
            }
            return;
          }

          case 'CAPTURE_SUBSCRIPTIONS': {
            const tab = await findYouTubeTab();
            if (!tab?.id) {
              sendResponse(commandFailure({ code: 'NO_YOUTUBE_TAB', errorKey: 'errNoTab' }));
              return;
            }
            const accountRes = await sendBridgeMessage<AccountIdentity>(tab.id, {
              kind: 'DETECT_ACCOUNT',
            });
            const channelsRes = await sendBridgeMessage<ChannelRecord[]>(tab.id, {
              kind: 'CAPTURE_CHANNELS',
            });
            if (!channelsRes.ok) {
              sendResponse(commandFailure(channelsRes));
              return;
            }

            const account = accountRes.ok ? accountRes.data : null;
            const accountName = account ? accountTitle(account.title) : undefined;
            const snapshot = createSnapshotObject({
              name:
                message.saveSnapshotName?.trim() ||
                `${accountName ? `${accountName} · ` : ''}${channelCount(channelsRes.data.length)}`,
              source: 'capture',
              accountName,
              channels: channelsRes.data,
            });
            await saveSnapshot(snapshot);
            sendResponse({
              ok: true,
              data: {
                snapshot,
                account,
                usedFallback: Boolean(channelsRes.usedFallback),
              },
            } satisfies ExtensionResponse);
            return;
          }

          case 'START_JOB': {
            clearLoopTimer();
            const job = await startJob(message.payload, {
              onBadgeUpdate: updateBadge,
              onScheduleAlarm: scheduleAlarm,
            });
            void runJobLoopStep();
            sendResponse({ ok: true, data: job } satisfies ExtensionResponse);
            return;
          }

          case 'PAUSE_JOB': {
            clearLoopTimer();
            const job = await pauseJob({
              onBadgeUpdate: updateBadge,
              onClearAlarm: clearAlarm,
            });
            sendResponse({ ok: true, data: job } satisfies ExtensionResponse);
            return;
          }

          case 'RESUME_JOB': {
            clearLoopTimer();
            const job = await resumeJob({
              onBadgeUpdate: updateBadge,
              onScheduleAlarm: scheduleAlarm,
              onClearAlarm: clearAlarm,
            });
            if (job?.status === 'running') {
              void runJobLoopStep();
            }
            sendResponse({ ok: true, data: job } satisfies ExtensionResponse);
            return;
          }

          case 'CANCEL_JOB': {
            clearLoopTimer();
            const job = await cancelJob({
              onBadgeUpdate: updateBadge,
              onClearAlarm: clearAlarm,
            });
            sendResponse({ ok: true, data: job } satisfies ExtensionResponse);
            return;
          }

          case 'RETRY_FAILED': {
            clearLoopTimer();
            const job = await retryFailedItems(message.jobId, {
              onBadgeUpdate: updateBadge,
              onScheduleAlarm: scheduleAlarm,
            });
            if (!job) {
              sendResponse(commandFailure({ errorKey: 'errNoRetry' }));
              return;
            }
            void runJobLoopStep();
            sendResponse({ ok: true, data: job } satisfies ExtensionResponse);
            return;
          }

          case 'OPEN_WORKSPACE': {
            await chrome.tabs.create({ url: chrome.runtime.getURL('workspace.html') });
            sendResponse({ ok: true, data: null } satisfies ExtensionResponse);
            return;
          }

          case 'OPEN_YOUTUBE': {
            const existing = await findYouTubeTab();
            if (existing?.id) {
              await chrome.tabs.update(existing.id, { active: true });
              if (existing.windowId !== undefined) {
                await chrome.windows.update(existing.windowId, { focused: true });
              }
            } else {
              await chrome.tabs.create({ url: 'https://www.youtube.com/feed/channels' });
            }
            sendResponse({ ok: true, data: null } satisfies ExtensionResponse);
            return;
          }
        }
      } catch {
        sendResponse(commandFailure({ code: 'UNKNOWN', errorKey: 'errBackground' }));
      }
    })();

    return true;
  });

  // Resume an interrupted running job if the service worker restarts
  void (async () => {
    await settings.ready();
    const job = await getActiveJob();
    if (job?.status === 'running') {
      void runJobLoopStep();
    }
  })();
});
