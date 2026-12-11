import { ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutModal } from './components/AboutModal';
import { Header } from './components/Header';
import { HistorySidebar } from './components/HistorySidebar';
import { ResultCard } from './components/ResultCard';
import { ScannerPanel } from './components/ScannerPanel';
import { SettingsModal } from './components/SettingsModal';
import type {
  ForensicReport,
  ScanMode,
  StoredProviderSettings,
} from './types/forensics';
import { callAIWithSmartFallback } from './utils/aiClient';
import {
  buildFormattedReportText,
  copyToClipboard,
  generateForensicPngCard,
} from './utils/cardExporter';
import {
  isProviderConfigured,
  loadProviderConfig,
  persistProviderConfig,
  STORAGE_KEY_HISTORY,
} from './utils/providers';
import {
  buildAlgorithmicOnlyReport,
  runHardSecurityChecks,
} from './utils/securityEngine';

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

function loadScanHistory(): ForensicReport[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ForensicReport[]).slice(0, 5) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState<StoredProviderSettings>(() =>
    loadProviderConfig(),
  );
  const [mode, setMode] = useState<ScanMode>('text');
  const [textInput, setTextInput] = useState('');

  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageNote, setImageNote] = useState('');

  const [isScanning, setIsScanning] = useState(false);
  const [scanStageIndex, setScanStageIndex] = useState(0);
  const [fallbackStatus, setFallbackStatus] = useState<string | null>(null);

  const [currentReport, setCurrentReport] = useState<ForensicReport | null>(
    null,
  );
  const [history, setHistory] = useState<ForensicReport[]>(() =>
    loadScanHistory(),
  );

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const resultSectionRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'info') => {
      setToast({ message, type });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const saveHistoryReport = useCallback((report: ForensicReport) => {
    setHistory((prev) => {
      const next = [report, ...prev.filter((r) => r.id !== report.id)].slice(
        0,
        5,
      );
      try {
        localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(next));
      } catch {
        // Ignore storage quota error
      }
      return next;
    });
  }, []);

  const executeScan = useCallback(
    async (overrideText?: string, overrideMode?: ScanMode) => {
      const activeMode = overrideMode || mode;
      const activeText =
        typeof overrideText === 'string' ? overrideText : textInput;

      if (activeMode === 'text' && !activeText.trim()) {
        showToast('يرجى لصق نص الرسالة أو الرابط المراد فحصه أولاً.', 'error');
        return;
      }

      if (activeMode === 'image' && !imageBase64) {
        showToast('يرجى رفع صورة أو لقطة شاشة أولاً.', 'error');
        return;
      }

      const telemetryInput =
        activeMode === 'text' ? activeText : imageNote || '';
      const telemetry = runHardSecurityChecks(telemetryInput);

      setIsScanning(true);
      setScanStageIndex(0);
      setFallbackStatus(null);

      const stageTimer1 = setTimeout(() => setScanStageIndex(1), 500);
      const stageTimer2 = setTimeout(() => setScanStageIndex(2), 1100);

      try {
        const aiReady = isProviderConfigured(settings);

        if (!aiReady) {
          // Instant Free Algorithmic Mode (no API key needed)
          await new Promise((r) => setTimeout(r, 420));
          const algorithmicReport = buildAlgorithmicOnlyReport(
            activeText.trim(),
            telemetry,
            activeMode,
            imageName,
          );
          setCurrentReport(algorithmicReport);
          saveHistoryReport(algorithmicReport);
          setTimeout(() => {
            resultSectionRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'nearest',
            });
          }, 80);
          showToast('تم إصدار التقرير الخوارزمي السريع بنجاح.', 'info');
          return;
        }

        const aiReport = await callAIWithSmartFallback(
          settings,
          {
            mode: activeMode,
            text: activeText,
            imageBase64,
            imageMimeType,
            imageName,
            imageNote,
            telemetry,
          },
          (statusMsg) => setFallbackStatus(statusMsg),
        );

        setCurrentReport(aiReport);
        saveHistoryReport(aiReport);
        setTimeout(() => {
          resultSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        }, 80);
        showToast('اكتمل الفحص الجنائي بالذكاء الاصطناعي.', 'success');
      } catch (err) {
        const errorMsg =
          err instanceof Error
            ? err.message
            : 'حدث خطأ غير متوقع أثناء الفحص.';
        showToast(errorMsg, 'error');
      } finally {
        clearTimeout(stageTimer1);
        clearTimeout(stageTimer2);
        setIsScanning(false);
        setFallbackStatus(null);
      }
    },
    [
      mode,
      textInput,
      imageBase64,
      imageMimeType,
      imageName,
      imageNote,
      settings,
      saveHistoryReport,
      showToast,
    ],
  );

  const handleSmartPaste = async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        showToast(
          'المتصفح لا يمنح صلاحية القراءة التلقائية للحافظة؛ الصق النص يدوياً.',
          'info',
        );
        return;
      }
      const clipText = await navigator.clipboard.readText();
      if (!clipText.trim()) {
        showToast('الحافظة فارغة حالياً.', 'info');
        return;
      }
      setMode('text');
      setTextInput(clipText);
      await executeScan(clipText, 'text');
    } catch {
      showToast(
        'تعذر الوصول للحافظة تلقائياً. الصق النص داخل المربع ثم اضغط بدء الفحص.',
        'info',
      );
    }
  };

  const handleImageSelected = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('يرجى اختيار ملف صورة صالح (PNG, JPG, WEBP).', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('حجم الصورة يتجاوز 10 ميجابايت.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) return;
      const base64Data = result.slice(commaIdx + 1);
      setImagePreview(result);
      setImageBase64(base64Data);
      setImageMimeType(file.type || 'image/png');
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    setImageMimeType(null);
    setImageName(null);
  };

  const handleExportPng = async () => {
    if (!currentReport) return;
    setIsExportingPng(true);
    try {
      const blob = await generateForensicPngCard(currentReport);
      const file = new File([blob], `DRAA-AI-Alert-${currentReport.id}.png`, {
        type: 'image/png',
      });

      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `تنبيه أمني من DRAA-AI: ${currentReport.verdict_title}`,
          text: `نسبة الخطورة: ${currentReport.risk_score}% — ${currentReport.threat_type}`,
          files: [file],
        });
        showToast('تمت مشاركة بطاقة التحذير المصورة.', 'success');
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `DRAA-AI-Alert-${currentReport.id}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast('تم تنزيل بطاقة التحذير المصورة (PNG).', 'success');
      }
    } catch {
      showToast('تعذر تصدير بطاقة الصورة.', 'error');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleShareReport = async () => {
    if (!currentReport) return;
    const text = buildFormattedReportText(currentReport);
    try {
      if (navigator.share) {
        await navigator.share({
          title: `DRAA-AI: ${currentReport.verdict_title}`,
          text,
        });
      } else {
        await copyToClipboard(text);
        showToast('تم نسخ التحذير الجاهز للمشاركة عبر واتساب وتيليجرام.', 'success');
      }
    } catch {
      await copyToClipboard(text);
      showToast('تم نسخ نص التحذير إلى الحافظة.', 'success');
    }
  };

  const handleCopyReport = async () => {
    if (!currentReport) return;
    try {
      await copyToClipboard(buildFormattedReportText(currentReport));
      showToast('تم نسخ التقرير الأمني إلى الحافظة.', 'success');
    } catch {
      showToast('تعذر النسخ إلى الحافظة.', 'error');
    }
  };

  const handleSaveSettings = (next: StoredProviderSettings) => {
    setSettings(next);
    persistProviderConfig(next);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY_HISTORY);
    } catch {
      // ignore
    }
    showToast('تم مسح سجل الفحوصات الأخيرة.', 'info');
  };

  return (
    <div className="cyber-bg flex min-h-screen flex-col text-slate-100">
      <Header
        settings={settings}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero Title */}
        <section className="mb-6 flex flex-col gap-3 sm:mb-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-lg border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>محرك كشف التصيد والاحتيال الرقمي</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
              افحص الرسائل، الروابط، وإيصالات الدفع في ثوانٍ
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
              تحليل فوري يجمع بين الفحص الخوارزمي الحتمي للروابط والملفات وبين الذكاء الاصطناعي لكشف الهندسة الاجتماعية وتزوير الصور.
            </p>
          </div>
        </section>

        {/* Main Asymmetric 8/4 Layout */}
        <div className="grid min-w-0 gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-8">
            <ScannerPanel
              mode={mode}
              onModeChange={setMode}
              textInput={textInput}
              onTextChange={setTextInput}
              imagePreview={imagePreview}
              imageName={imageName}
              imageNote={imageNote}
              onImageNoteChange={setImageNote}
              onImageSelected={handleImageSelected}
              onClearImage={handleClearImage}
              onSmartPaste={handleSmartPaste}
              onStartScan={() => executeScan()}
              isScanning={isScanning}
              scanStageIndex={scanStageIndex}
              fallbackStatus={fallbackStatus}
              isAiConfigured={isProviderConfigured(settings)}
            />

            {currentReport && (
              <div ref={resultSectionRef} className="min-w-0">
                <ResultCard
                  report={currentReport}
                  isExportingPng={isExportingPng}
                  onExportPng={handleExportPng}
                  onShareReport={handleShareReport}
                  onCopyReport={handleCopyReport}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                />
              </div>
            )}
          </div>

          <div className="min-w-0 lg:col-span-4">
            <HistorySidebar
              history={history}
              activeReportId={currentReport?.id || null}
              onSelectReport={(report) => setCurrentReport(report)}
              onClearHistory={handleClearHistory}
            />
          </div>
        </div>
      </main>

      {/* Mandatory Developer Attribution Footer */}
      <footer className="mt-10 border-t border-sky-400/15 bg-[#050811]/90 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center sm:flex-row sm:px-6 sm:text-right">
          <p className="text-xs font-bold text-slate-300 sm:text-sm">
            تطوير وهندسة:{' '}
            <span className="text-sky-300">ناجي رياض سالم عبدالله</span>{' '}
            <span className="text-slate-500">|</span>{' '}
            <span dir="ltr" className="font-mono text-xs text-slate-300">
              Naji Riyadh Salem Abdullah
            </span>
          </p>
          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            className="text-xs font-semibold text-slate-400 underline-offset-4 hover:text-sky-300 hover:underline"
          >
            معلومات المحرك وبنية الأمان
          </button>
        </div>
      </footer>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        onToast={showToast}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed inset-x-4 bottom-4 z-50 rounded-xl border px-4 py-3 text-center text-xs font-bold shadow-2xl backdrop-blur-md sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-sm sm:text-right sm:text-sm ${
            toast.type === 'error'
              ? 'border-red-500/45 bg-red-950/90 text-red-200'
              : toast.type === 'success'
                ? 'border-emerald-500/45 bg-emerald-950/90 text-emerald-200'
                : 'border-sky-400/45 bg-slate-900/95 text-sky-200'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
