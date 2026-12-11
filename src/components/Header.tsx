import { Info, KeyRound, ShieldCheck } from 'lucide-react';
import type { StoredProviderSettings } from '../types/forensics';
import { isProviderConfigured, PROVIDERS } from '../utils/providers';

interface HeaderProps {
  settings: StoredProviderSettings;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
}

export function Header({
  settings,
  onOpenSettings,
  onOpenAbout,
}: HeaderProps) {
  const provider = PROVIDERS[settings.providerId] || PROVIDERS.gemini;
  const configured = isProviderConfigured(settings);

  const statusLabel = configured
    ? provider.id === 'local'
      ? 'المحلي مفعل'
      : `${provider.id.toUpperCase()} مفعل`
    : 'تفعيل AI مجاناً';

  return (
    <header className="sticky top-0 z-30 border-b border-sky-400/15 bg-[#050811]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/12 shadow-[0_0_24px_rgba(14,165,233,0.18)] sm:h-11 sm:w-11">
            <ShieldCheck className="h-5 w-5 text-sky-400 sm:h-6 sm:w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                dir="ltr"
                className="font-mono text-base font-bold tracking-wider text-white sm:text-xl"
              >
                DRAA-AI
              </span>
              <span className="hidden rounded-md border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 sm:inline-block">
                v3.0 FORENSIC
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400 sm:text-sm">
              درع الذكاء الاصطناعي لكشف التصيد والاحتيال الرقمي
            </p>
          </div>
        </div>

        <nav
          aria-label="إجراءات المحرك"
          className="flex shrink-0 items-center gap-2"
        >
          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/40 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 sm:text-sm"
          >
            <Info className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span className="hidden sm:inline">عن المحرك</span>
            <span className="sm:hidden">حول</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="إعداد المحرك الذكي ومفاتيح API"
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-sky-500 sm:px-3.5 sm:text-sm ${
              configured
                ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300 hover:bg-emerald-500/20'
                : 'border-sky-400/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
            }`}
          >
            <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusLabel}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
