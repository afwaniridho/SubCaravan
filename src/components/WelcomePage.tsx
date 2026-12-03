import {
  ArrowLeftRight,
  Clock3,
  ExternalLink,
  FolderOpen,
  Pin,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useEffect } from 'react';
import { getSettings } from '../lib/storage';
import { applyThemePreference } from '../lib/theme';

const YOUTUBE_CHANNELS_URL = 'https://www.youtube.com/feed/channels';

export function WelcomePage() {
  useEffect(() => {
    void getSettings().then((settings) => {
      applyThemePreference(settings.theme);
    });
  }, []);

  const openWorkspace = () => {
    const url = chrome.runtime.getURL('workspace.html');
    void chrome.tabs.create({ url });
  };

  return (
    <div className="min-h-screen bg-[var(--sc-bg)] text-[var(--sc-text)] flex flex-col">
      <div className="w-full max-w-[840px] mx-auto px-6 py-8 flex-1 flex flex-col gap-6">
        <header className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <img
              src="/icons/icon-128.png"
              alt="SubCaravan"
              className="w-10 h-10 rounded-[11px] avatar-ring shadow-xs"
            />
            <div>
              <div className="text-[16px] font-semibold tracking-tight">SubCaravan</div>
              <div className="text-[12px] text-[var(--sc-muted)]">
                Transfer, Export &amp; Manage Subscriptions for YouTube™
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium bg-[var(--sc-surface)] text-[var(--sc-muted)] border border-[var(--sc-border)]">
            <ShieldCheck
              className="w-3.5 h-3.5 text-[var(--sc-success)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            100% Local · Zero Tracking · No API Keys
          </span>
        </header>

        <section className="space-y-3">
          <h1 className="text-[30px] sm:text-[36px] font-bold tracking-tight leading-[1.12]">
            Ready to move or back up your YouTube subscriptions.
          </h1>
          <p className="text-[15px] text-[var(--sc-muted)] leading-relaxed max-w-[660px]">
            Capture every channel from personal or Brand Accounts in any language, import Google
            Takeout archives, compare with Smart Diff, export CSV/JSON/OPML backups, or bulk
            unsubscribe safely — completely inside your browser.
          </p>
        </section>

        <section aria-label="Quick start steps" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="sc-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center">
                <Pin className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-mono text-[var(--sc-muted)]">STEP 1</span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[14.5px] font-semibold">Pin SubCaravan</h2>
              <p className="text-[12.5px] text-[var(--sc-muted)] leading-relaxed">
                Click the Extensions puzzle icon at the top-right of your browser and pin{' '}
                <strong className="text-[var(--sc-text)]">SubCaravan</strong> so you can open the
                Side Panel anytime alongside YouTube.
              </p>
            </div>
          </article>

          <article className="sc-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center">
                <Upload className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-mono text-[var(--sc-muted)]">STEP 2</span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[14.5px] font-semibold">Capture or drop Takeout</h2>
              <p className="text-[12.5px] text-[var(--sc-muted)] leading-relaxed">
                Open YouTube signed in to your source account and click{' '}
                <strong className="text-[var(--sc-text)]">Capture Account</strong> — or drop any
                Google Takeout <code className="font-mono text-[11.5px]">.zip</code>,{' '}
                <code className="font-mono text-[11.5px]">.csv</code>, or{' '}
                <code className="font-mono text-[11.5px]">.opml</code> file.
              </p>
            </div>
          </article>

          <article className="sc-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center">
                <ArrowLeftRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-mono text-[var(--sc-muted)]">STEP 3</span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[14.5px] font-semibold">Switch, Diff &amp; Run</h2>
              <p className="text-[12.5px] text-[var(--sc-muted)] leading-relaxed">
                Switch to your target YouTube account, click{' '}
                <strong className="text-[var(--sc-text)]">Compare with Active Account</strong> to
                skip duplicates, and start your transfer quietly in the background.
              </p>
            </div>
          </article>
        </section>

        <section className="sc-card p-4 flex items-start gap-3">
          <Clock3
            className="w-4 h-4 shrink-0 mt-0.5 text-[var(--sc-accent)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div className="text-[13px] text-[var(--sc-muted)] leading-relaxed">
            <strong className="text-[var(--sc-text)]">Built for large lists:</strong> Keep any
            YouTube tab open while running. YouTube enforces a daily subscribe cap (~75 channels per
            day) — if triggered, SubCaravan pauses automatically, preserves your remaining queue,
            and notifies you when it&apos;s safe to resume.
          </div>
        </section>

        <section className="flex flex-wrap items-center gap-3">
          <a
            href={YOUTUBE_CHANNELS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sc-btn sc-btn-hover inline-flex items-center gap-2 px-4 py-2.5 sc-inner bg-[var(--sc-accent)] text-white text-[13.5px] font-semibold shadow-xs"
          >
            <ExternalLink className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            Open YouTube Subscriptions
          </a>
          <button
            type="button"
            onClick={openWorkspace}
            className="sc-btn sc-btn-hover inline-flex items-center gap-2 px-4 py-2.5 sc-inner bg-[var(--sc-surface)] border border-[var(--sc-border)] text-[var(--sc-text)] text-[13.5px] font-medium cursor-pointer"
          >
            <FolderOpen
              className="w-4 h-4 text-[var(--sc-muted)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Open Full Workspace
          </button>
        </section>

        <footer className="mt-auto pt-5 border-t border-[var(--sc-border)] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[var(--sc-muted)]">
          <span>
            Free &amp; open-source · Independent tool, not affiliated with Google LLC or YouTube.
          </span>
          <a
            href="https://github.com/afwaniridho/subcaravan/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--sc-text)] underline underline-offset-4"
          >
            Report a bug or request a feature
          </a>
        </footer>
      </div>
    </div>
  );
}
