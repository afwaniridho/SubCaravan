import { dedupeChannels } from '../src/lib/diff';
import type { BridgeRequest, BridgeResponse, ChannelRecord } from '../src/lib/types';
import { collectChannelsViaDom, executeOnCurrentChannelDom } from '../src/lib/youtube/domFallback';

const REQ_EVENT = 'SUBCARAVAN_MAIN_REQ';
const RES_EVENT = 'SUBCARAVAN_MAIN_RES';
const YOUTUBE_ORIGIN = 'https://www.youtube.com';

function sendToMainWorld<T = unknown>(
  payload: BridgeRequest,
  timeoutMs = 30000,
): Promise<BridgeResponse<T>> {
  return new Promise((resolve) => {
    const requestId = crypto.randomUUID();

    const timer = setTimeout(() => {
      window.removeEventListener('message', onMessage);
      resolve({
        ok: false,
        code: 'NETWORK',
        error: 'YouTube page did not respond in time. Try refreshing the YouTube tab.',
      });
    }, timeoutMs);

    function onMessage(event: MessageEvent) {
      if (event.source !== window) return;
      const msg = event.data as {
        type?: string;
        requestId?: string;
        response?: BridgeResponse<T>;
      } | null;
      if (!msg || msg.type !== RES_EVENT || msg.requestId !== requestId || !msg.response) {
        return;
      }
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      resolve(msg.response);
    }

    window.addEventListener('message', onMessage);
    window.postMessage({ type: REQ_EVENT, requestId, payload }, YOUTUBE_ORIGIN);
  });
}

export default defineContentScript({
  matches: ['https://www.youtube.com/*'],
  runAt: 'document_idle',
  main() {
    window.addEventListener('message', (event: MessageEvent) => {
      if (event.source !== window) return;
      const data = event.data as { type?: string; count?: number; page?: number } | null;
      if (data?.type === 'SUBCARAVAN_CAPTURE_PROGRESS') {
        chrome.runtime
          .sendMessage({
            type: 'CAPTURE_PROGRESS',
            count: data.count ?? 0,
            page: data.page ?? 1,
          })
          .catch(() => {
            // Side panel/workspace may not be open
          });
      }
    });

    chrome.runtime.onMessage.addListener((message: BridgeRequest, _sender, sendResponse) => {
      if (!message || typeof message !== 'object' || !('kind' in message)) {
        return false;
      }

      (async () => {
        if (message.kind === 'CAPTURE_CHANNELS') {
          const primary = await sendToMainWorld<ChannelRecord[]>(message, 90000);
          if (primary.ok) {
            sendResponse({
              ok: true,
              data: dedupeChannels(primary.data),
              usedFallback: false,
            });
            return;
          }
          if (primary.code === 'SCHEMA_CHANGED') {
            const fallback = await collectChannelsViaDom();
            sendResponse(fallback);
            return;
          }
          sendResponse(primary);
          return;
        }

        if (message.kind === 'EXECUTE_SUBSCRIPTION') {
          if (message.preferDomFallback) {
            const domRes = await executeOnCurrentChannelDom(message.action, message.channel);
            if (domRes.ok) {
              sendResponse(domRes);
              return;
            }
          }

          const primary = await sendToMainWorld(message, 25000);
          if (!primary.ok && primary.code === 'SCHEMA_CHANGED') {
            const fallback = await executeOnCurrentChannelDom(message.action, message.channel);
            if (fallback.ok) {
              sendResponse(fallback);
              return;
            }
          }
          sendResponse(primary);
          return;
        }

        const res = await sendToMainWorld(message, 20000);
        sendResponse(res);
      })();

      return true;
    });
  },
});
