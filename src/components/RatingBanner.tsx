import { Star, X } from 'lucide-react';
import { t } from '../lib/i18n';
import { getStoreReviewUrl } from '../lib/runtime';

interface RatingBannerProps {
  onRate: () => void;
  onDismiss: () => void;
}

export function RatingBanner({ onRate, onDismiss }: RatingBannerProps) {
  const reviewUrl = getStoreReviewUrl();

  return (
    <aside
      aria-label={t('rate')}
      className="sc-card p-3 flex items-center justify-between gap-2.5 flex-wrap"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-7 h-7 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center shrink-0">
          <Star className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="text-[12px] text-[var(--sc-muted)] leading-snug">{t('ratingHelp')}</p>
      </div>

      <div className="flex items-center gap-1.5 ms-auto">
        <a
          href={reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onRate}
          className="sc-btn sc-btn-hover px-2.5 py-1.5 sc-inner bg-[var(--sc-accent)] text-white text-[11.5px] font-semibold inline-flex items-center gap-1"
        >
          {t('rate')}
        </a>
        <button
          type="button"
          aria-label={t('dismissRating')}
          onClick={onDismiss}
          className="sc-btn p-1.5 sc-inner text-[var(--sc-muted)] hover:text-[var(--sc-text)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
