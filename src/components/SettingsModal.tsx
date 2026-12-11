import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { StoredProviderSettings } from '../types/forensics';
import { testProviderConnection } from '../utils/aiClient';
import { PROVIDERS, STORAGE_KEY_API } from '../utils/providers';

interface SettingsModalProps {
  isOpen: boolean;
  settings: StoredProviderSettings;
  onClose: () => void;
  onSave: (nextSettings: StoredProviderSettings) => void;
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function SettingsModal({
  isOpen,
  settings,
  onClose,
  onSave,
  onToast,
}: SettingsModalProps) {
  const [providerId, setProviderId] = useState(settings.providerId);
  const [model, setModel] = useState(settings.model);
  const [customModel, setCustomModel] = useState('');
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl);
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(
    settings.apiKeys,
  );
  const [customUrls, setCustomUrls] = useState<Record<string, string>>(
    settings.customUrls,
  );
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setProviderId(settings.providerId);
    const prov = PROVIDERS[settings.providerId] || PROVIDERS.gemini;
    const isPreset = prov.models.includes(settings.model);
    setModel(isPreset ? settings.model : '__custom__');
    setCustomModel(isPreset ? '' : settings.model);
    setBaseUrl(settings.baseUrl || prov.baseUrl);
    setApiKeys({ ...settings.apiKeys });
    setCustomUrls({ ...settings.customUrls });
    setInlineError(null);
    setShowKey(false);
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentProvider = PROVIDERS[providerId] || PROVIDERS.gemini;
  const currentKey = apiKeys[providerId] || '';

  const handleProviderChange = (nextId: string) => {
    const nextProv = PROVIDERS[nextId] || PROVIDERS.gemini;
    setProviderId(nextId);
    setModel(
      nextProv.models.length > 0 ? nextProv.defaultModel : '__custom__',
    );
    setCustomModel(nextProv.models.length > 0 ? '' : nextProv.defaultModel);
    setBaseUrl(customUrls[nextId] || nextProv.baseUrl);
    setInlineError(null);
  };

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);

    const resolvedModel =
      model === '__custom__' ? customModel.trim() : model.trim();
    const resolvedUrl = baseUrl.trim() || currentProvider.baseUrl;
    const trimmedKey = currentKey.trim();

    if (!resolvedUrl) {
      setInlineError('يرجى إدخال رابط نقطة النهاية (Base URL).');
      return;
    }
    if (!resolvedModel) {
      setInlineError('يرجى اختيار أو إدخال اسم النموذج.');
      return;
    }
    if (currentProvider.requiresKey && !trimmedKey) {
      setInlineError(
        `يتطلب ${currentProvider.name} إدخال مفتاح API صالح قبل الاختبار.`,
      );
      return;
    }

    setIsTesting(true);
    try {
      const testRes = await testProviderConnection(
        currentProvider,
        resolvedUrl,
        trimmedKey,
      );
      if (!testRes.ok) {
        setInlineError(
          `فشل التحقق من المفتاح (رمز الخطأ ${testRes.status}). تأكد من نسخ مفتاح API كاملاً وبشكل صحيح.`,
        );
        setIsTesting(false);
        return;
      }

      const nextApiKeys = { ...apiKeys, [providerId]: trimmedKey };
      const nextCustomUrls = { ...customUrls };
      if (resolvedUrl !== currentProvider.baseUrl) {
        nextCustomUrls[providerId] = resolvedUrl;
      }

      if (providerId === 'gemini' && typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY_API, trimmedKey);
      }

      onSave({
        providerId,
        model: resolvedModel,
        baseUrl: resolvedUrl,
        apiKeys: nextApiKeys,
        customUrls: nextCustomUrls,
      });

      onToast(
        testRes.skipped
          ? `تم حفظ إعدادات ${currentProvider.name} بنجاح.`
          : `تم التحقق من الاتصال وحفظ ${currentProvider.name} بنجاح.`,
        'success',
      );
      onClose();
    } catch {
      setInlineError(
        'تعذر الوصول للخادم أثناء الاختبار. تحقق من اتصالك بالإنترنت أو صحة الرابط.',
      );
    } finally {
      setIsTesting(false);
    }
  };

  const handleDeleteKey = () => {
    const nextApiKeys = { ...apiKeys };
    delete nextApiKeys[providerId];
    setApiKeys(nextApiKeys);

    if (providerId === 'gemini' && typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY_API);
    }

    onSave({
      ...settings,
      apiKeys: nextApiKeys,
    });
    onToast('تم حذف المفتاح من التخزين المحلي.', 'info');
  };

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
        aria-labelledby="settings-modal-title"
        className="glass-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/12 text-sky-400">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="settings-modal-title"
                className="text-base font-extrabold text-white sm:text-lg"
              >
                إعداد المحرك الذكي ومفاتيح API
              </h2>
              <p className="text-xs text-slate-400">
                تُحفظ المفاتيح محلياً في متصفحك فقط ولا تُرسل لأي خادم وسيط.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الإعدادات"
            className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 transition hover:border-sky-400/40 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSaveAndTest} className="space-y-4">
          {/* Provider Selector */}
          <div>
            <label
              htmlFor="ai-provider-select"
              className="mb-1.5 block text-xs font-bold text-slate-200 sm:text-sm"
            >
              مزود الذكاء الاصطناعي
            </label>
            <select
              id="ai-provider-select"
              value={providerId}
              onChange={(e) => handleProviderChange(e.target.value)}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white"
            >
              {Object.values(PROVIDERS).map((prov) => (
                <option
                  key={prov.id}
                  value={prov.id}
                  className="bg-slate-950 text-white"
                >
                  {prov.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-sky-300/90">
              {currentProvider.helpNote}
            </p>
          </div>

          {/* Model Selection */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ai-model-select"
                className="mb-1.5 block text-xs font-bold text-slate-200 sm:text-sm"
              >
                النموذج (Model)
              </label>
              <select
                id="ai-model-select"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                dir="ltr"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-xs text-white sm:text-sm"
              >
                {currentProvider.models.map((m) => (
                  <option key={m} value={m} className="bg-slate-950 text-white">
                    {m}
                  </option>
                ))}
                <option value="__custom__" className="bg-slate-950 text-white">
                  نموذج مخصص (Custom)...
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="ai-base-url"
                className="mb-1.5 block text-xs font-bold text-slate-200 sm:text-sm"
              >
                رابط نقطة النهاية (Base URL)
              </label>
              <input
                id="ai-base-url"
                type="url"
                dir="ltr"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://..."
                className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          {model === '__custom__' && (
            <div>
              <label
                htmlFor="ai-custom-model"
                className="mb-1.5 block text-xs font-bold text-slate-200"
              >
                اسم النموذج المخصص
              </label>
              <input
                id="ai-custom-model"
                type="text"
                dir="ltr"
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                placeholder="e.g. llama3.2-vision"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-slate-500"
              />
            </div>
          )}

          {/* API Key Input */}
          <div>
            <label
              htmlFor="ai-api-key-input"
              className="mb-1.5 block text-xs font-bold text-slate-200 sm:text-sm"
            >
              مفتاح API{' '}
              {!currentProvider.requiresKey && (
                <span className="font-normal text-slate-400">
                  (اختياري للمحلي)
                </span>
              )}
            </label>
            <div className="relative flex items-center">
              <input
                id="ai-api-key-input"
                type={showKey ? 'text' : 'password'}
                dir="ltr"
                value={currentKey}
                onChange={(e) =>
                  setApiKeys((prev) => ({
                    ...prev,
                    [providerId]: e.target.value,
                  }))
                }
                placeholder={
                  currentProvider.requiresKey
                    ? 'AIzaSy... / sk-...'
                    : 'اختياري للخادم المحلي'
                }
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-3.5 font-mono text-xs text-white placeholder:text-slate-500 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label="إظهار أو إخفاء المفتاح"
                className="absolute left-2.5 rounded-md p-1 text-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {inlineError && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/12 px-3.5 py-2.5 text-xs font-bold text-red-300"
            >
              {inlineError}
            </p>
          )}

          {/* 3-Step BYOK Visual Guide */}
          <div className="rounded-xl border border-sky-400/25 bg-[#050811]/75 p-4 space-y-2.5">
            <h3 className="text-xs font-extrabold text-sky-300 sm:text-sm">
              كيف تحصل على مفتاح Gemini مجاني في 30 ثانية؟
            </h3>
            <ol className="space-y-2 text-xs leading-relaxed text-slate-300">
              <li className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 font-mono text-[11px] font-bold text-sky-300">
                  1
                </span>
                <span>افتح Google AI Studio عبر الرابط الرسمي:</span>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-sky-400 underline hover:text-sky-300"
                >
                  <span>aistudio.google.com/app/apikey</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 font-mono text-[11px] font-bold text-sky-300">
                  2
                </span>
                <span>
                  اضغط على زر{' '}
                  <strong className="font-mono text-white">
                    Create API Key
                  </strong>{' '}
                  ثم انسخ المفتاح المجاني.
                </span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 font-mono text-[11px] font-bold text-sky-300">
                  3
                </span>
                <span>
                  الصقه في الحقل أعلاه واضغط{' '}
                  <strong className="text-white">حفظ واختبار الاتصال</strong>.
                </span>
              </li>
            </ol>
          </div>

          {/* Modal Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={handleDeleteKey}
              disabled={!currentKey}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>حذف المفتاح</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:text-white"
              >
                إغلاق
              </button>
              <button
                type="submit"
                disabled={isTesting}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-sky-300 disabled:opacity-60 sm:text-sm"
              >
                {isTesting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>حفظ واختبار الاتصال</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
