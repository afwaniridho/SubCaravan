import { Archive, ChevronRight, Download, FileArchive, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { AccountIdentity, ChannelRecord, Snapshot } from '../../lib/types';

interface CaptureStepProps {
  layout: 'sidepanel' | 'workspace';
  account: AccountIdentity | null;
  snapshots: Snapshot[];
  capturing: boolean;
  captureProgress: { count: number; page: number } | null;
  importingFile: boolean;
  onCaptureAccount: () => void;
  onImportFile: (file: File | undefined) => Promise<void>;
  onImportPaste: (rawText: string) => Promise<boolean>;
  onLoadSnapshot: (channels: ChannelRecord[], label: string) => void;
}

export function CaptureStep({
  layout,
  account,
  snapshots,
  capturing,
  captureProgress,
  importingFile,
  onCaptureAccount,
  onImportFile,
  onImportPaste,
  onLoadSnapshot,
}: CaptureStepProps) {
  const [dragOver, setDragOver] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileSelection(file: File | undefined) {
    await onImportFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handlePasteSubmit() {
    const ok = await onImportPaste(pasteText);
    if (ok) {
      setPasteOpen(false);
      setPasteText('');
    }
  }

  return (
    <div className={layout === 'workspace' ? 'grid grid-cols-2 gap-3.5 items-start' : 'space-y-3'}>
      <section className="sc-card p-4 space-y-3">
        <div>
          <h2 className="text-[14px] font-semibold tracking-tight">
            Capture from Active YouTube Tab
          </h2>
          <p className="text-[12.5px] text-[var(--sc-muted)] mt-0.5 leading-relaxed">
            Reads all subscriptions directly from your signed-in YouTube channel (including Brand
            Accounts) in seconds—no API key or English-only UI needed.
          </p>
        </div>

        <button
          type="button"
          disabled={capturing}
          onClick={onCaptureAccount}
          className="sc-btn sc-btn-hover w-full py-2.5 px-4 sc-inner bg-[var(--sc-accent)] text-white text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Download className="w-4 h-4" strokeWidth={1.75} />
          {capturing
            ? captureProgress
              ? `Capturing… ${captureProgress.count} channels`
              : 'Capturing subscriptions…'
            : account
              ? `Capture ${account.title}`
              : 'Capture Active Account'}
        </button>

        {capturing && (
          <progress className="sc-progress" aria-label="Capturing YouTube subscriptions" />
        )}
      </section>

      <section className="sc-card p-4 space-y-3">
        <div>
          <h2 className="text-[14px] font-semibold tracking-tight">
            Import Google Takeout or File
          </h2>
          <p className="text-[12.5px] text-[var(--sc-muted)] mt-0.5 leading-relaxed">
            Supports localized Google Takeout <code className="text-[11.5px]">.zip</code>,{' '}
            <code className="text-[11.5px]">.csv</code>,{' '}
            <code className="text-[11.5px]">.json</code>, and{' '}
            <code className="text-[11.5px]">.opml</code>.
          </p>
        </div>

        {/* biome-ignore lint/a11y/noStaticElementInteractions: dropzone wraps a native label/file input */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void handleFileSelection(e.dataTransfer.files?.[0]);
          }}
          className={`border border-dashed sc-inner p-4 text-center transition-colors ${
            dragOver
              ? 'border-[var(--sc-accent)] bg-[var(--sc-accent-soft)]'
              : 'border-[var(--sc-border)] bg-[var(--sc-surface-subtle)]/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.csv,.tsv,.json,.opml,.xml,.txt"
            className="sr-only"
            id="sc-file-import"
            onChange={(e) => void handleFileSelection(e.target.files?.[0])}
          />
          <label
            htmlFor="sc-file-import"
            className="flex flex-col items-center gap-1.5 cursor-pointer"
          >
            <FileArchive className="w-5 h-5 text-[var(--sc-accent)]" strokeWidth={1.75} />
            <span className="text-[13px] font-medium">
              {importingFile ? 'Reading archive…' : 'Drop Takeout .zip / .csv or click to browse'}
            </span>
            <span className="text-[11.5px] text-[var(--sc-muted)]">
              Processed 100% locally in your browser
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setPasteOpen((v) => !v)}
            className="sc-btn text-[12px] font-medium text-[var(--sc-accent)] cursor-pointer"
          >
            {pasteOpen ? 'Hide paste box' : 'Paste handles or URLs instead'}
          </button>
          {snapshots.length > 0 && (
            <span className="text-[11.5px] text-[var(--sc-muted)] tabular-nums">
              {snapshots.length} saved snapshot{snapshots.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {pasteOpen && (
          <div className="space-y-2 pt-1">
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={4}
              placeholder="@mkbhd, https://www.youtube.com/channel/UCBJycsmduvYEL83R_U4JriQ"
              className="w-full p-2.5 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12px] focus:outline-none focus:border-[var(--sc-accent)]"
            />
            <button
              type="button"
              onClick={() => void handlePasteSubmit()}
              className="sc-btn sc-btn-hover w-full py-2 px-3 sc-inner bg-[var(--sc-text)] text-[var(--sc-bg)] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" strokeWidth={1.75} />
              Load Pasted Channels
            </button>
          </div>
        )}
      </section>

      {snapshots.length > 0 && (
        <section
          className={`sc-card p-3.5 space-y-2 ${layout === 'workspace' ? 'col-span-2' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold flex items-center gap-1.5">
              <Archive className="w-3.5 h-3.5 text-[var(--sc-muted)]" strokeWidth={1.75} />
              Recent Local Snapshots
            </span>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {snapshots.slice(0, 4).map((snap) => (
              <button
                key={snap.id}
                type="button"
                onClick={() => onLoadSnapshot(snap.channels, snap.name)}
                className="sc-btn sc-btn-hover flex items-center justify-between gap-2 p-2.5 sc-inner bg-[var(--sc-surface-subtle)]/70 hover:bg-[var(--sc-surface-subtle)] text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium truncate">{snap.name}</div>
                  <div className="text-[11px] text-[var(--sc-muted)] tabular-nums">
                    {snap.channels.length} channels · {snap.source}
                  </div>
                </div>
                <ChevronRight
                  className="w-4 h-4 text-[var(--sc-muted)] shrink-0"
                  strokeWidth={1.75}
                />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
