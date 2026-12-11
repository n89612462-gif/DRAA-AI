import {
  ClipboardPaste,
  Eraser,
  FileSearch,
  Image as ImageIcon,
  MessageSquareWarning,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { ScanMode } from '../types/forensics';
import { SAMPLES } from '../utils/securityEngine';

interface ScannerPanelProps {
  mode: ScanMode;
  onModeChange: (mode: ScanMode) => void;
  textInput: string;
  onTextChange: (val: string) => void;
  imagePreview: string | null;
  imageName: string | null;
  imageNote: string;
  onImageNoteChange: (val: string) => void;
  onImageSelected: (file: File) => void;
  onClearImage: () => void;
  onSmartPaste: () => void;
  onStartScan: () => void;
  isScanning: boolean;
  scanStageIndex: number;
  fallbackStatus: string | null;
  isAiConfigured: boolean;
}

const SCAN_STEPS = [
  '1. فك تشفير الروابط والأنماط الخوارزمية...',
  '2. تحليل الهندسة الاجتماعية وعزل الحقن...',
  '3. إصدار التقييم الأمني الجنائي...',
];

export function ScannerPanel({
  mode,
  onModeChange,
  textInput,
  onTextChange,
  imagePreview,
  imageName,
  imageNote,
  onImageNoteChange,
  onImageSelected,
  onClearImage,
  onSmartPaste,
  onStartScan,
  isScanning,
  scanStageIndex,
  fallbackStatus,
  isAiConfigured,
}: ScannerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onImageSelected(file);
  };

  return (
    <section
      aria-label="أداة الفحص الأمني"
      className="glass-card relative min-w-0 overflow-hidden rounded-2xl p-4 sm:p-6"
    >
      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="نوع الفحص"
        className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-sky-400/15 bg-[#050811]/80 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'text'}
          onClick={() => onModeChange('text')}
          className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-sky-500 sm:text-sm ${
            mode === 'text'
              ? 'bg-sky-500 text-slate-950 shadow-[0_4px_20px_rgba(14,165,233,0.35)]'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <MessageSquareWarning className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">فحص الرسائل والروابط</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'image'}
          onClick={() => onModeChange('image')}
          className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-sky-500 sm:text-sm ${
            mode === 'image'
              ? 'bg-sky-500 text-slate-950 shadow-[0_4px_20px_rgba(14,165,233,0.35)]'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">فحص الصور ولقطات الشاشة</span>
        </button>
      </div>

      {/* Text Scanner Tab */}
      {mode === 'text' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="suspicious-text-input"
              className="text-sm font-bold text-slate-200"
            >
              الصق الرسالة النصية، عرض العمل، أو الرابط المشبوه
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSmartPaste}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/12 px-3 py-1.5 text-xs font-bold text-sky-300 transition hover:bg-sky-500/22 focus:outline-none focus:ring-2 focus:ring-sky-500 sm:whitespace-nowrap"
              >
                <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                <span>لصق وفحص فوري (Smart Paste)</span>
              </button>

              {textInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => onTextChange('')}
                  aria-label="مسح النص"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-red-400/40 hover:text-red-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>مسح</span>
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <textarea
              id="suspicious-text-input"
              rows={6}
              value={textInput}
              onChange={(e) => onTextChange(e.target.value)}
              placeholder="مثال: تم إيقاف حسابك البنكي مؤقتاً، يرجى تحديث بياناتك عبر الرابط التالي..."
              className="glass-input w-full resize-y rounded-xl p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 sm:text-base"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>يتم عزل النص وفحصه ضد محاولات حقن الأوامر (Prompt Injection)</span>
              <span className="font-mono">{textInput.length} حرف</span>
            </div>
          </div>

          {/* Sample Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-slate-400">
              عينات اختبار سريعة:
            </span>
            <button
              type="button"
              onClick={() => onTextChange(SAMPLES.bank)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-300 transition hover:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-red-400"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>رسالة بنك وهمية</span>
            </button>
            <button
              type="button"
              onClick={() => onTextChange(SAMPLES.job)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>رابط توظيف احتيالي</span>
            </button>
            <button
              type="button"
              onClick={() => onTextChange(SAMPLES.safe)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>رسالة آمنة</span>
            </button>
          </div>
        </div>
      ) : (
        /* Image Scanner Tab */
        <div className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative rounded-xl border-2 border-dashed p-6 text-center transition ${
              isDragging
                ? 'border-sky-400 bg-sky-500/12'
                : 'border-sky-400/25 bg-[#050811]/65 hover:border-sky-400/50'
            }`}
          >
            <input
              ref={fileInputRef}
              id="forensic-image-upload"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImageSelected(file);
              }}
            />

            {!imagePreview ? (
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/10 text-sky-400">
                  <UploadCloud className="h-7 w-7" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-200 sm:text-base">
                    اسحب وأفلت إيصال التحويل أو لقطة الشاشة هنا
                  </p>
                  <p className="text-xs text-slate-400">
                    يدعم كشف تزوير الإيصالات البنكية، الخطوط المعدلة، وصفحات التصيد (PNG, JPG, WEBP)
                  </p>
                </div>
                <label
                  htmlFor="forensic-image-upload"
                  className="cursor-pointer rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-bold text-sky-200 transition hover:bg-sky-500/25 focus-within:ring-2 focus-within:ring-sky-500 sm:text-sm"
                >
                  اختيار صورة من الجهاز أو الكاميرا
                </label>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative mx-auto max-h-64 w-fit overflow-hidden rounded-xl border border-sky-400/30 bg-slate-950">
                  <img
                    src={imagePreview}
                    alt={imageName || 'معاينة الصورة المرفوعة'}
                    className="max-h-64 w-auto object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <span className="font-mono text-xs text-slate-300">
                    {imageName}
                  </span>
                  <button
                    type="button"
                    onClick={onClearImage}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-500/12 px-3 py-1.5 text-xs font-bold text-red-300 transition hover:bg-red-500/22"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>إزالة الصورة</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="image-analyst-note"
              className="mb-1.5 block text-xs font-bold text-slate-300"
            >
              ملاحظة اختيارية للمحقق (مثال: اسم البنك المتوقع أو سياق الرسالة)
            </label>
            <input
              id="image-analyst-note"
              type="text"
              value={imageNote}
              onChange={(e) => onImageNoteChange(e.target.value)}
              placeholder="مثال: وصلني هذا الإيصال من مشترٍ عبر واتساب..."
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
            />
          </div>
        </div>
      )}

      {/* Primary Action CTA */}
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          {isAiConfigured
            ? 'المحرك الذكي مفعل: سيتم دمج الفحص الخوارزمي مع التحليل الجنائي العميق.'
            : 'يعمل فوراً بالوضع الخوارزمي المجاني بدون مفتاح، أو فعّل Gemini مجاناً للتحليل العميق.'}
        </p>

        <button
          type="button"
          disabled={isScanning}
          onClick={onStartScan}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-sky-500 to-cyan-400 px-5 py-3.5 text-center text-sm font-extrabold text-slate-950 shadow-[0_8px_28px_rgba(14,165,233,0.35)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:whitespace-nowrap sm:px-6 sm:text-base"
        >
          <ScanSearch className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>بدء الفحص الأمني بالذكاء الاصطناعي</span>
        </button>
      </div>

      {/* Cyber Shield Radar Scanning Overlay */}
      {isScanning && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#050811]/92 p-6 text-center backdrop-blur-md"
        >
          <div className="relative mb-5 flex h-28 w-28 items-center justify-center">
            <span className="pulse-ring absolute inset-0 rounded-full border border-sky-400/50" />
            <span className="pulse-ring-delayed absolute inset-0 rounded-full border border-cyan-300/35" />
            <div className="radar-sweep absolute inset-1 rounded-full border border-sky-400/30" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-sky-400/60 bg-slate-950 shadow-[0_0_24px_rgba(14,165,233,0.45)]">
              <ScanSearch className="h-7 w-7 text-sky-400" aria-hidden="true" />
            </div>
          </div>

          <p className="text-base font-extrabold text-white">
            جاري الفحص الجنائي السيبراني...
          </p>

          {fallbackStatus && (
            <p className="mt-2 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300">
              {fallbackStatus}
            </p>
          )}

          <ol className="mt-4 space-y-1.5 text-xs sm:text-sm">
            {SCAN_STEPS.map((step, idx) => {
              const isActive = idx === scanStageIndex;
              const isDone = idx < scanStageIndex;
              return (
                <li
                  key={step}
                  className={`transition ${
                    isActive
                      ? 'font-bold text-sky-300'
                      : isDone
                        ? 'text-emerald-400'
                        : 'text-slate-500'
                  }`}
                >
                  {step}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
