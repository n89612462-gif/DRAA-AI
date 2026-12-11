import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Globe,
  KeyRound,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { ForensicReport } from '../types/forensics';

interface ResultCardProps {
  report: ForensicReport;
  isExportingPng: boolean;
  onExportPng: () => void;
  onShareReport: () => void;
  onCopyReport: () => void;
  onOpenSettings: () => void;
}

export function ResultCard({
  report,
  isExportingPng,
  onExportPng,
  onShareReport,
  onCopyReport,
  onOpenSettings,
}: ResultCardProps) {
  const score = report.risk_score;
  const isSafe = score <= 25;
  const isSuspicious = score > 25 && score <= 65;

  const strokeColor = isSafe ? '#10B981' : isSuspicious ? '#F59E0B' : '#EF4444';
  const badgeClasses = isSafe
    ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
    : isSuspicious
      ? 'border-amber-500/35 bg-amber-500/12 text-amber-300'
      : 'border-red-500/40 bg-red-500/15 text-red-300';
  const titleColor = isSafe
    ? 'text-emerald-400'
    : isSuspicious
      ? 'text-amber-400'
      : 'text-red-400';

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const formattedTime = new Date(report.timestamp).toLocaleString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'short',
  });

  return (
    <section
      aria-label="تقرير الفحص الجنائي"
      className="glass-card min-w-0 space-y-5 overflow-hidden rounded-2xl p-4 sm:p-6"
    >
      {/* Algorithmic-Only Mode Header Notice */}
      {report.isAlgorithmicOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-xs font-bold text-sky-200 sm:text-sm">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
            <span>تقرير الفحص الخوارزمي السريع (مجاني بدون مفتاح)</span>
          </div>
          <span className="font-mono text-[11px] text-sky-300">
            LOCAL RULE ENGINE
          </span>
        </div>
      )}

      {/* Gauge + Verdict Header */}
      <div className="flex flex-col items-center gap-6 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-start">
        <div
          data-testid="risk-gauge"
          className="relative flex h-36 w-36 shrink-0 items-center justify-center"
        >
          <svg
            viewBox="0 0 128 128"
            className="h-full w-full"
            role="img"
            aria-label={`نسبة الخطورة ${score} بالمئة`}
          >
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth="10"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="gauge-circle"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`font-mono text-3xl font-extrabold ${titleColor}`}
            >
              {score}%
            </span>
            <span className="font-mono text-[10px] tracking-widest text-slate-400">
              RISK SCORE
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2.5 text-center sm:text-right">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold ${badgeClasses}`}
            >
              {isSafe ? (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{report.threat_type}</span>
            </span>
            <span className="font-mono text-xs text-slate-400">
              {formattedTime}
            </span>
          </div>

          <h2 className={`text-2xl font-black sm:text-3xl ${titleColor}`}>
            {report.verdict_title}
          </h2>

          <p className="break-words text-xs leading-relaxed text-slate-400 sm:text-sm">
            المحتوى المفحوص:{' '}
            <span className="text-slate-200">{report.snippet}</span>
          </p>
        </div>
      </div>

      {/* Layer 1: Technical Telemetry Strip */}
      <div className="rounded-xl border border-sky-400/20 bg-[#050811]/80 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xs font-extrabold text-sky-300 sm:text-sm">
            <Globe className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>الفحص الخوارزمي التقني (Technical Telemetry)</span>
          </h3>
          <span className="font-mono text-[11px] text-slate-400">
            {report.telemetry.triggers.length} مؤشر تقني
          </span>
        </div>

        {report.telemetry.domains.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">
              النطاقات المستخرجة:
            </span>
            {report.telemetry.domains.map((domain) => (
              <code
                key={domain}
                dir="ltr"
                className="max-w-full break-all rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-xs text-sky-300"
              >
                {domain}
              </code>
            ))}
          </div>
        )}

        {report.telemetry.triggers.length > 0 ? (
          <ul className="space-y-2">
            {report.telemetry.triggers.map((t) => {
              const sevStyle =
                t.severity === 'critical'
                  ? 'border-red-500/35 bg-red-500/10 text-red-200'
                  : t.severity === 'high'
                    ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                    : 'border-sky-500/35 bg-sky-500/10 text-sky-200';
              return (
                <li
                  key={t.id}
                  className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${sevStyle}`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span>{t.label}</span>
                    <span className="font-mono text-[10px] uppercase">
                      {t.severity}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] opacity-90">{t.detail}</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-slate-400">
            لم تُرصد روابط خبيثة، ملفات تنفيذية خطرة، أو انتحال نطاقات في الفحص التقني الحتمي.
          </p>
        )}
      </div>

      {/* Red Flags & Actionable Advice */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-4 space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
            <AlertTriangle
              className={`h-4 w-4 ${titleColor}`}
              aria-hidden="true"
            />
            <span>المؤشرات والعلامات المرصودة</span>
          </h3>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
            {report.red_flags.map((flag, idx) => (
              <li key={`${idx}-${flag.slice(0, 16)}`} className="flex gap-2">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: strokeColor }}
                  aria-hidden="true"
                />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>الإجراء المطلوب فوراً</span>
          </h3>
          <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
            {report.actionable_advice}
          </p>
        </div>
      </div>

      {/* Export & Viral Share Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          disabled={isExportingPng}
          onClick={onExportPng}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2.5 text-xs font-bold text-sky-200 transition hover:bg-sky-500/25 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60 sm:w-auto sm:whitespace-nowrap sm:text-sm"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isExportingPng
              ? 'جاري توليد البطاقة...'
              : 'تصدير بطاقة تحذير مصورة (PNG)'}
          </span>
        </button>

        <button
          type="button"
          onClick={onShareReport}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/22 focus:outline-none focus:ring-2 focus:ring-emerald-400 sm:flex-none sm:whitespace-nowrap sm:text-sm"
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>مشاركة التحذير</span>
        </button>

        <button
          type="button"
          onClick={onCopyReport}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-slate-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 sm:flex-none sm:whitespace-nowrap sm:text-sm"
        >
          <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>نسخ التقرير</span>
        </button>
      </div>

      {/* High-Contrast CTA Banner when in Free Algorithmic Mode */}
      {report.isAlgorithmicOnly && (
        <div className="rounded-xl border border-sky-400/45 bg-gradient-to-l from-sky-500/20 via-cyan-500/12 to-slate-900/90 p-4 sm:p-5">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-extrabold text-white sm:text-base">
                هل تريد كشف الخداع النفسي وفحص الصور بعمق الذكاء الاصطناعي؟
              </p>
              <p className="text-xs text-slate-300">
                اربط مفتاح Google Gemini المجاني في أقل من دقيقة لتفعيل التحليل الجنائي العميق وقراءة الإيصالات (OCR).
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-center text-xs font-extrabold text-slate-950 shadow-[0_6px_22px_rgba(56,189,248,0.35)] transition hover:bg-sky-300 focus:outline-none focus:ring-2 focus:ring-white sm:w-auto sm:whitespace-nowrap sm:text-sm"
            >
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>تفعيل المحرك الذكي مجاناً في 30 ثانية</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
