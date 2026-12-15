import {
  ChevronDown,
  ExternalLink,
  Globe,
  Link2,
  Plus,
  Puzzle,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { ExtensionSite } from '../types';
import { deriveSiteName, normalizeExtensionUrl } from '../utils/extensionStorage';

interface ExtensionsViewProps {
  isVisible: boolean;
  isDesktop: boolean;
  sites: ExtensionSite[];
  runningSiteId: string | null;
  onAddSite: (site: ExtensionSite) => void;
  onRemoveSite: (id: string) => void;
  onSelectRunningSite: (id: string | null) => void;
  onMinimizeToBackground: () => void;
  onCloseCompletely: () => void;
}

export function ExtensionsView({
  isVisible,
  isDesktop,
  sites,
  runningSiteId,
  onAddSite,
  onRemoveSite,
  onSelectRunningSite,
  onMinimizeToBackground,
  onCloseCompletely,
}: ExtensionsViewProps) {
  const [subTab, setSubTab] = useState<'sites' | 'url'>('sites');
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const runningSite = sites.find((s) => s.id === runningSiteId) ?? null;

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const normalized = normalizeExtensionUrl(urlInput);
    if (!normalized) {
      setFormError('Enter a valid URL (e.g. https://git-scopex.vercel.app/)');
      return;
    }

    const existing = sites.find((s) => s.url === normalized);
    if (existing) {
      setUrlInput('');
      setNameInput('');
      onSelectRunningSite(existing.id);
      setSubTab('sites');
      return;
    }

    const newSite: ExtensionSite = {
      id: `ext_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: deriveSiteName(normalized, nameInput),
      url: normalized,
      createdAt: Date.now(),
    };

    onAddSite(newSite);
    setUrlInput('');
    setNameInput('');
    onSelectRunningSite(newSite.id);
    setSubTab('sites');
  };

  const handleMinimize = () => {
    setSubTab('sites');
    onMinimizeToBackground();
  };

  const boundsClass = isDesktop
    ? 'fixed inset-y-0 right-0 left-[528px] xl:left-[552px]'
    : 'fixed inset-x-0 top-0 pt-safe bottom-[calc(4rem+1px+env(safe-area-inset-bottom))]';

  const containerPositionClass = isVisible
    ? `${boundsClass} z-30 flex flex-col opacity-100`
    : `${boundsClass} z-10 flex flex-col pointer-events-none select-none opacity-100`;

  return (
    <section
      aria-label="Extensions"
      style={{
        backgroundColor: 'var(--app-bg)',
        color: 'var(--app-text)',
      }}
      className={containerPositionClass}
    >
      {/* Top Bar: Extension Icon + Sites / URL buttons + Minimize (Dropdown) & Stop (Cross) */}
      <div
        style={{
          backgroundColor: 'var(--app-surface)',
          borderColor: 'var(--app-border)',
        }}
        className="relative z-20 flex h-11 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <Puzzle className="h-3.5 w-3.5" aria-hidden="true" />
          </span>

          <div
            role="tablist"
            aria-label="Extension sections"
            style={{
              backgroundColor: 'var(--app-surface-2)',
              borderColor: 'var(--app-border)',
            }}
            className="grid grid-cols-2 gap-0.5 rounded-lg border p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'sites'}
              onClick={() => setSubTab('sites')}
              className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === 'sites'
                  ? 'bg-violet-600 text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
              }`}
            >
              <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Sites</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'url'}
              onClick={() => setSubTab('url')}
              className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === 'url'
                  ? 'bg-violet-600 text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
              }`}
            >
              <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>URL</span>
            </button>
          </div>
        </div>

        {/* Right Controls: Dropdown = Minimize & Keep Running in Background | Cross = Stop & Clear */}
        <div className="flex shrink-0 items-center gap-1">
          {runningSite && (
            <>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                aria-label="Reload active site"
                title="Reload site"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-text-muted)] transition-colors hover:bg-black/5 hover:text-[var(--app-text)] dark:hover:bg-white/10"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href={runningSite.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open site in new tab"
                title="Open in browser tab"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-text-muted)] transition-colors hover:bg-black/5 hover:text-[var(--app-text)] dark:hover:bg-white/10"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </>
          )}

          <button
            type="button"
            onClick={handleMinimize}
            aria-label={runningSite ? 'Minimize and keep running in background' : 'Back to chats'}
            title={runningSite ? 'Keep running in background' : 'Minimize extension'}
            className={`flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
              runningSite
                ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300'
                : 'border-[var(--app-border)] bg-[var(--app-surface-2)] text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
            }`}
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">
              {runningSite ? 'Background' : 'Minimize'}
            </span>
          </button>

          {runningSite && (
            <button
              type="button"
              onClick={onCloseCompletely}
              aria-label="Close and stop background site"
              title="Stop & close site"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        {/* SITES TAB: Always mounted while site runs so switching to URL tab or minimizing never pauses media */}
        <div
          className={`flex min-h-0 flex-1 flex-col ${
            subTab === 'sites' ? 'relative z-10' : 'pointer-events-none absolute inset-0 z-0'
          }`}
        >
          {/* Left-Right Scrollable Site Strip */}
          <div
            style={{
              backgroundColor: 'var(--app-surface)',
              borderColor: 'var(--app-border)',
            }}
            className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b px-3 py-1.5"
          >
            {sites.length === 0 ? (
              <button
                type="button"
                onClick={() => setSubTab('url')}
                className="flex h-7 items-center gap-1 rounded-lg border border-dashed border-violet-500/40 px-2.5 text-xs font-medium text-violet-600 hover:bg-violet-500/10 dark:text-violet-300"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add your first URL
              </button>
            ) : (
              sites.map((site) => {
                const isRunning = site.id === runningSiteId;
                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => onSelectRunningSite(site.id)}
                    style={{
                      backgroundColor: isRunning ? 'var(--app-bubble-me)' : 'var(--app-surface-2)',
                      borderColor: isRunning ? 'var(--app-bubble-me-border)' : 'var(--app-border)',
                    }}
                    className={`flex h-7 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isRunning
                        ? 'text-[var(--app-text)] shadow-xs'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400/70'
                      }`}
                    />
                    <span>{site.name}</span>
                  </button>
                );
              })
            )}
          </div>

          {/* Embedded Site Viewport (stays foreground-painted behind chat UI when minimized via Dropdown) */}
          <div className="relative flex min-h-0 flex-1 flex-col">
            {runningSite ? (
              <iframe
                key={`${runningSite.id}-${reloadNonce}`}
                src={runningSite.url}
                title={runningSite.name}
                allow="autoplay; encrypted-media; picture-in-picture; clipboard-read; clipboard-write; microphone; camera; fullscreen"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full flex-1 border-0 bg-transparent"
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div
                  style={{
                    backgroundColor: 'var(--app-surface)',
                    borderColor: 'var(--app-border)',
                  }}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border text-violet-500 dark:text-violet-300"
                >
                  <Puzzle className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold">
                  {sites.length > 0 ? 'Tap a site above to open' : 'No extension sites yet'}
                </p>
                <p className="mt-1 max-w-xs text-xs text-[var(--app-text-muted)]">
                  Use the down arrow to keep music or tools playing in the background, or X to stop completely.
                </p>
                {sites.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setSubTab('url')}
                    className="mt-4 flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add URL
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* URL TAB: Add & Manage Saved URLs */}
        {subTab === 'url' && (
          <div
            style={{ backgroundColor: 'var(--app-bg)', opacity: 0.999 }}
            className="absolute inset-0 z-20 flex-1 overflow-y-auto p-4 sm:p-5"
          >
            <div className="mx-auto w-full max-w-lg space-y-4">
              <form
                onSubmit={handleAddSubmit}
                style={{
                  backgroundColor: 'var(--app-surface)',
                  borderColor: 'var(--app-border)',
                }}
                className="space-y-2.5 rounded-2xl border p-3.5"
              >
              <label htmlFor="ext-url-input" className="block text-xs font-medium text-[var(--app-text-muted)]">
                Add site URL
              </label>
              <input
                id="ext-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setFormError(null);
                }}
                placeholder="https://git-scopex.vercel.app/"
                style={{
                  backgroundColor: 'var(--app-surface-2)',
                  borderColor: 'var(--app-border)',
                  color: 'var(--app-text)',
                }}
                className="h-9 w-full rounded-xl border px-3 text-xs placeholder:text-[var(--app-text-muted)]/70 outline-none focus:border-violet-400"
              />

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={32}
                  placeholder="Label (optional, e.g. YT Music)"
                  style={{
                    backgroundColor: 'var(--app-surface-2)',
                    borderColor: 'var(--app-border)',
                    color: 'var(--app-text)',
                  }}
                  className="h-9 flex-1 rounded-xl border px-3 text-xs placeholder:text-[var(--app-text-muted)]/70 outline-none focus:border-violet-400"
                />
                <button
                  type="submit"
                  className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add
                </button>
              </div>

              {formError && (
                <p role="alert" className="text-[11px] text-rose-500 dark:text-rose-400">
                  {formError}
                </p>
              )}
            </form>

            {sites.length > 0 && (
              <div className="space-y-1.5">
                <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--app-text-muted)]">
                  Saved Sites ({sites.length})
                </p>
                <ul
                  style={{
                    backgroundColor: 'var(--app-surface)',
                    borderColor: 'var(--app-border)',
                  }}
                  className="overflow-hidden rounded-2xl border"
                >
                  {sites.map((site, idx) => {
                    const isRunning = site.id === runningSiteId;
                    return (
                      <li
                        key={site.id}
                        style={{
                          borderTopColor: idx > 0 ? 'var(--app-border)' : undefined,
                        }}
                        className={`flex items-center justify-between gap-2 px-3 py-2.5 ${
                          idx > 0 ? 'border-t' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectRunningSite(site.id);
                            setSubTab('sites');
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              isRunning ? 'bg-emerald-500' : 'bg-zinc-400/60'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold">{site.name}</p>
                            <p className="truncate text-[11px] text-[var(--app-text-muted)]">
                              {site.url}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveSite(site.id)}
                          aria-label={`Remove ${site.name}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--app-text-muted)] hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
