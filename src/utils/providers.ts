import type { AIProviderConfig, StoredProviderSettings } from '../types/forensics';

export const PROVIDERS: Record<string, AIProviderConfig> = {
  gemini: {
    id: 'gemini',
    name: 'Google Gemini (مجاني وسريع)',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    models: [
      'gemini-flash-latest',
      'gemini-3.5-flash-lite',
      'gemini-3.5-pro',
      'gemini-3.0-flash',
      'gemini-2.5-flash',
    ],
    defaultModel: 'gemini-flash-latest',
    supportsVision: true,
    requiresKey: true,
    helpNote:
      'احصل على مفتاح مجاني من Google AI Studio (aistudio.google.com). يدعم فحص النصوص والصور بدقة عالية.',
  },
  zai: {
    id: 'zai',
    name: 'Z.AI / Zhipu GLM (مجاني للصور والنصوص)',
    protocol: 'openai',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    models: ['glm-4-flash', 'glm-4v-flash', 'glm-4-plus'],
    defaultModel: 'glm-4-flash',
    supportsVision: true,
    requiresKey: true,
    helpNote:
      'استخدم glm-4-flash المجاني للنصوص السريعة، و glm-4v-flash المجاني لفحص الصور وإيصالات الدفع.',
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic Claude (Direct Official API)',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1/messages',
    models: ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest'],
    defaultModel: 'claude-3-5-sonnet-latest',
    supportsVision: true,
    requiresKey: true,
    helpNote:
      'اتصال مباشر بواجهة Anthropic الرسمية (يدعم فحص الصور والرسائل بدقة فائقة).',
  },
  local: {
    id: 'local',
    name: 'Local Agent (OpenCode / Ollama / LM Studio)',
    protocol: 'openai',
    baseUrl: 'http://localhost:11434/v1/chat/completions',
    models: ['llama3.2-vision', 'qwen2.5-coder', 'glm-4'],
    defaultModel: 'llama3.2-vision',
    supportsVision: true,
    requiresKey: false,
    helpNote:
      'تشغيل محلي كامل بدون مفتاح API. يمكنك تعديل Base URL لمنفذ OpenCode أو LM Studio أو Ollama.',
  },
  groq: {
    id: 'groq',
    name: 'Groq (فائق السرعة)',
    protocol: 'openai',
    baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
    models: ['llama-3.3-70b-versatile', 'llama-3.2-11b-vision-preview'],
    defaultModel: 'llama-3.3-70b-versatile',
    supportsVision: true,
    requiresKey: true,
    helpNote:
      'استخدم llama-3.2-11b-vision-preview لفحص الصور، أو llama-3.3-70b-versatile للنصوص.',
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter (بوابة شاملة)',
    protocol: 'openai',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    models: [
      'google/gemini-2.0-flash-exp:free',
      'anthropic/claude-3.5-sonnet',
      'z-ai/glm-4-32b',
    ],
    defaultModel: 'google/gemini-2.0-flash-exp:free',
    supportsVision: true,
    requiresKey: true,
    helpNote:
      'يتيح الوصول لعشرات النماذج المجانية والمدفوعة عبر مفتاح OpenRouter واحد.',
  },
  openai: {
    id: 'openai',
    name: 'OpenAI (GPT-4o)',
    protocol: 'openai',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    models: ['gpt-4o-mini', 'gpt-4o'],
    defaultModel: 'gpt-4o-mini',
    supportsVision: true,
    requiresKey: true,
    helpNote: 'يدعم نماذج GPT-4o و GPT-4o-mini لتحليل النصوص والصور.',
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek',
    protocol: 'openai',
    baseUrl: 'https://api.deepseek.com/v1/chat/completions',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    defaultModel: 'deepseek-chat',
    supportsVision: false,
    requiresKey: true,
    helpNote: 'مخصص لتحليل النصوص والروابط (لا يدعم فحص الصور حالياً).',
  },
  mistral: {
    id: 'mistral',
    name: 'Mistral AI',
    protocol: 'openai',
    baseUrl: 'https://api.mistral.ai/v1/chat/completions',
    models: ['pixtral-12b-2409', 'mistral-small-latest'],
    defaultModel: 'pixtral-12b-2409',
    supportsVision: true,
    requiresKey: true,
    helpNote:
      'استخدم pixtral-12b-2409 لتحليل الصور والنصوص، أو mistral-small-latest للنصوص.',
  },
  together: {
    id: 'together',
    name: 'Together AI',
    protocol: 'openai',
    baseUrl: 'https://api.together.xyz/v1/chat/completions',
    models: ['Qwen/Qwen2.5-72B-Instruct-Turbo', 'Qwen/Qwen2-VL-72B-Instruct'],
    defaultModel: 'Qwen/Qwen2.5-72B-Instruct-Turbo',
    supportsVision: true,
    requiresKey: true,
    helpNote: 'استخدم Qwen2-VL-72B-Instruct لفحص الصور، أو Qwen2.5-72B للنصوص.',
  },
  custom: {
    id: 'custom',
    name: 'Custom Endpoint (نقطة نهاية مخصصة)',
    protocol: 'openai',
    baseUrl: '',
    models: [],
    defaultModel: '',
    supportsVision: true,
    requiresKey: false,
    helpNote:
      'أدخل رابط أي خادم متوافق مع بروتوكول OpenAI Chat Completions واسم النموذج يدوياً.',
  },
};

export const STORAGE_KEY_API = 'draa_ai_gemini_api_key';
export const STORAGE_KEY_CONFIG = 'draa_ai_provider_config_v2';
export const STORAGE_KEY_HISTORY = 'draa_ai_scan_history';

export function loadProviderConfig(): StoredProviderSettings {
  const legacyKey =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem(STORAGE_KEY_API) || ''
      : '';

  const defaultConfig: StoredProviderSettings = {
    providerId: 'gemini',
    model: PROVIDERS.gemini.defaultModel,
    baseUrl: PROVIDERS.gemini.baseUrl,
    apiKeys: legacyKey ? { gemini: legacyKey } : {},
    customUrls: {},
  };

  if (typeof localStorage === 'undefined') return defaultConfig;

  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY_CONFIG) || 'null',
    ) as Partial<StoredProviderSettings> | null;
    if (saved && saved.providerId && PROVIDERS[saved.providerId]) {
      return {
        ...defaultConfig,
        ...saved,
        apiKeys: { ...defaultConfig.apiKeys, ...(saved.apiKeys || {}) },
        customUrls: { ...(saved.customUrls || {}) },
      };
    }
  } catch {
    // Ignore malformed config
  }
  return defaultConfig;
}

export function persistProviderConfig(settings: StoredProviderSettings): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(settings));
}

export function isProviderConfigured(settings: StoredProviderSettings): boolean {
  const provider = PROVIDERS[settings.providerId] || PROVIDERS.gemini;
  const hasUrl = Boolean((settings.baseUrl || provider.baseUrl || '').trim());
  const hasModel = Boolean((settings.model || '').trim());
  const key = (settings.apiKeys[settings.providerId] || '').trim();
  if (!hasUrl || !hasModel) return false;
  return provider.requiresKey ? key.length > 0 : true;
}
