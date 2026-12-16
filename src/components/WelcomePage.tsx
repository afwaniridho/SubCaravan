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
import { t } from '../lib/i18n';
import { getSettings, YOUTUBE_DAILY_SAFE_CAP } from '../lib/storage';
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
              alt={t('appShortName')}
              className="w-10 h-10 shrink-0 rounded-[11px] avatar-ring shadow-xs"
            />
            <div>
              <div className="text-[16px] font-semibold tracking-tight">{t('appShortName')}</div>
              <div className="text-[12px] text-[var(--sc-muted)]">{t('tagline')}</div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium bg-[var(--sc-surface)] text-[var(--sc-muted)] border border-[var(--sc-border)]">
            <ShieldCheck
              className="w-3.5 h-3.5 text-[var(--sc-success)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t('privacyBadge')}
          </span>
        </header>

        <section className="space-y-3">
          <h1 className="text-[30px] sm:text-[36px] font-bold tracking-tight leading-[1.12]">
            {t('welcomeHeading')}
          </h1>
          <p className="text-[15px] text-[var(--sc-muted)] leading-relaxed max-w-[660px]">
            {t('welcomeIntro')}
          </p>
        </section>

        <section aria-label={t('quickStart')} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="sc-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center">
                <Pin className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[11px] uppercase font-mono text-[var(--sc-muted)]">
                {t('step', 1)}
              </span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[14.5px] font-semibold">{t('pinTitle')}</h2>
              <p className="text-[12.5px] text-[var(--sc-muted)] leading-relaxed">{t('pinHelp')}</p>
            </div>
          </article>

          <article className="sc-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center">
                <Upload className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[11px] uppercase font-mono text-[var(--sc-muted)]">
                {t('step', 2)}
              </span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[14.5px] font-semibold">{t('captureTitle')}</h2>
              <p className="text-[12.5px] text-[var(--sc-muted)] leading-relaxed">
                {t('captureHelp', t('captureActive'))}
              </p>
            </div>
          </article>

          <article className="sc-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center">
                <ArrowLeftRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[11px] uppercase font-mono text-[var(--sc-muted)]">
                {t('step', 3)}
              </span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[14.5px] font-semibold">{t('compareTitle')}</h2>
              <p className="text-[12.5px] text-[var(--sc-muted)] leading-relaxed">
                {t('compareHelp', t('compareAccount'))}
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
            {t('largeListHelp', YOUTUBE_DAILY_SAFE_CAP)}
          </div>
        </section>

        <section className="flex flex-wrap items-center gap-3">
          <a
            href={YOUTUBE_CHANNELS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sc-btn sc-btn-hover inline-flex items-center gap-2 px-4 py-2.5 sc-inner bg-[var(--sc-accent)] text-white text-[13.5px] font-semibold shadow-xs"
          >
            <ExternalLink
              className="w-4 h-4 rtl:-scale-x-100"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {t('openSubscriptions')}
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
            {t('openWorkspace')}
          </button>
        </section>

        <footer className="mt-auto pt-5 border-t border-[var(--sc-border)] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[var(--sc-muted)]">
          <span>{t('disclaimer')}</span>
          <a
            href="https://github.com/afwaniridho/subcaravan/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--sc-text)] underline underline-offset-4"
          >
            {t('feedback')}
          </a>
        </footer>
      </div>
    </div>
  );
}
