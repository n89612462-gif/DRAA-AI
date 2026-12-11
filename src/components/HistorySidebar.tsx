import {
  Clock,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Shield,
  Trash2,
} from 'lucide-react';
import type { ForensicReport } from '../types/forensics';

interface HistorySidebarProps {
  history: ForensicReport[];
  activeReportId: string | null;
  onSelectReport: (report: ForensicReport) => void;
  onClearHistory: () => void;
}

export function HistorySidebar({
  history,
  activeReportId,
  onSelectReport,
  onClearHistory,
}: HistorySidebarProps) {
  return (
    <aside
      aria-label="سجل الفحوصات وإرشادات الأمان"
      className="min-w-0 space-y-5"
    >
      {/* Recent 5 Scans */}
      <div className="glass-card min-w-0 overflow-hidden rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-white sm:text-base">
            <Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>سجل الفحوصات الأخيرة</span>
          </h2>

          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-bold text-red-300 transition hover:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>مسح السجل</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-slate-800/80 bg-[#050811]/60 p-5 text-center">
            <p className="text-xs font-semibold text-slate-400">
              لا توجد فحوصات محفوظة بعد. يتم حفظ آخر 5 فحوصات محلياً على جهازك.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {history.map((item) => {
              const isSelected = item.id === activeReportId;
              const scoreColor =
                item.risk_score <= 25
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
                  : item.risk_score <= 65
                    ? 'border-amber-500/40 bg-amber-500/12 text-amber-300'
                    : 'border-red-500/40 bg-red-500/12 text-red-300';
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectReport(item)}
                    className={`w-full rounded-xl border p-3 text-right transition focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                      isSelected
                        ? 'border-sky-400/50 bg-sky-500/12'
                        : 'border-slate-800 bg-[#050811]/65 hover:border-sky-400/30 hover:bg-slate-900/70'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${scoreColor}`}
                      >
                        {item.risk_score}%
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                        {item.mode === 'image' ? (
                          <ImageIcon className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <MessageSquare className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{item.threat_type}</span>
                      </span>
                    </div>
                    <p className="truncate text-xs font-bold text-slate-100">
                      {item.verdict_title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {item.snippet}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Quick Defense Rules */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
          <Shield className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>قواعد الحماية السريعة</span>
        </h2>
        <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
          <li className="flex gap-2">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>
              لا تشارك أبداً رمز التحقق (OTP) أو الرقم السري للبطاقة (CVV) مع أي جهة عبر الهاتف أو الروابط.
            </span>
          </li>
          <li className="flex gap-2">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              تحقق من اسم النطاق الفعلي قبل تسجيل الدخول؛ المحتالون يضيفون كلمات مثل secure أو verify.
            </span>
          </li>
          <li className="flex gap-2">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
            <span>
              امتنع تماماً عن تثبيت ملفات APK أو EXE المرسلة عبر واتساب أو تيليجرام بحجة تحديث التطبيقات.
            </span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
