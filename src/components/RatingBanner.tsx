import { Star, X } from 'lucide-react';
import { getStoreReviewUrl } from '../lib/runtime';

interface RatingBannerProps {
  onRate: () => void;
  onDismiss: () => void;
}

export function RatingBanner({ onRate, onDismiss }: RatingBannerProps) {
  const reviewUrl = getStoreReviewUrl();

  return (
    <aside
      aria-label="Rate SubCaravan"
      className="sc-card p-3 flex items-center justify-between gap-2.5 flex-wrap"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-7 h-7 rounded-[9px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center shrink-0">
          <Star className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="text-[12px] text-[var(--sc-muted)] leading-snug">
          Did SubCaravan save you time? A quick rating helps others discover it.
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 ml-auto">
        <a
          href={reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onRate}
          className="sc-btn sc-btn-hover px-2.5 py-1.5 sc-inner bg-[var(--sc-accent)] text-white text-[11.5px] font-semibold inline-flex items-center gap-1"
        >
          Rate SubCaravan
        </a>
        <button
          type="button"
          aria-label="Dismiss rating prompt"
          onClick={onDismiss}
          className="sc-btn p-1.5 sc-inner text-[var(--sc-muted)] hover:text-[var(--sc-text)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
