import {
  Award,
  Cpu,
  ExternalLink,
  Layers,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect } from 'react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        className="glass-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/12 text-sky-400">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="about-modal-title"
                className="text-base font-extrabold text-white sm:text-lg"
              >
                عن محرك DRAA-AI الأمني
              </h2>
              <p className="text-xs text-slate-400">
                بنية فحص جنائي ثلاثية الطبقات بدون خادم وسيط
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة المعلومات"
            className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 transition hover:border-sky-400/40 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 3-Layer Security Architecture */}
        <div className="space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-sky-300">
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>طبقات الحماية والتحليل الجنائي</span>
          </h3>

          <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
            <div className="rounded-xl border border-slate-800 bg-[#050811]/70 p-3.5">
              <p className="font-bold text-white">
                1. الفحص الخوارزمي الحتمي (Deterministic Telemetry)
              </p>
              <p className="mt-1 text-slate-400">
                يعمل محلياً ومجاناً بدون مفتاح API لرصد ملفات APK/EXE، نطاقات الانتحال IDN/Punycode، روابط IP المباشرة، الروابط المختصرة، ومصائد سرقة رموز OTP.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#050811]/70 p-3.5">
              <p className="font-bold text-white">
                2. جدار عزل الحمولة ومكافحة حقن الأوامر (Anti-Injection)
              </p>
              <p className="mt-1 text-slate-400">
                يعزل النصوص المفحوصة ضمن حدود صارمة لمنع تلاعب المحتالين بنموذج الذكاء الاصطناعي، ويرفع الخطورة تلقائياً إلى 99% عند رصد محاولات التضليل.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#050811]/70 p-3.5">
              <p className="font-bold text-white">
                3. التحليل متعدد الوسائط والنماذج (Multimodal AI Engine)
              </p>
              <p className="mt-1 text-slate-400">
                يدعم Google Gemini و Anthropic Claude و Z.AI و Ollama المحلي لتحليل الهندسة الاجتماعية وفحص الإيصالات البنكية المزورة بدقة جنائية.
              </p>
            </div>
          </div>
        </div>

        {/* Mandatory Developer Signature Badge */}
        <div className="rounded-2xl border border-sky-400/35 bg-gradient-to-l from-sky-500/15 via-slate-900/90 to-slate-950 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>بطاقة المطور والمعماري الأمني</span>
          </div>

          <div>
            <p className="text-base font-black text-white">
              ناجي رياض سالم عبدالله
            </p>
            <p dir="ltr" className="text-right font-mono text-xs text-sky-300">
              Naji Riyadh Salem Abdullah
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <Cpu className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Principal Software & Cybersecurity Architect</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-white"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://aistudio.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-white"
            >
              <span>Portfolio</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
