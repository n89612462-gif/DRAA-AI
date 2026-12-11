import type {
  AIProviderConfig,
  ForensicReport,
  HardSecurityTelemetry,
  ScanMode,
  StoredProviderSettings,
} from '../types/forensics';
import { PROVIDERS } from './providers';
import {
  extractAndNormalizeReport,
  sanitizeEvidenceDelimiters,
  SYSTEM_PROMPT,
} from './securityEngine';

interface ProviderHttpError extends Error {
  status?: number;
}

export interface ScanRequestInput {
  mode: ScanMode;
  text: string;
  imageBase64: string | null;
  imageMimeType: string | null;
  imageName: string | null;
  imageNote: string;
  telemetry: HardSecurityTelemetry;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleProviderErrorResponse(
  response: Response,
  providerName: string,
): Promise<never> {
  let errDetail = '';
  try {
    const errJson = (await response.json()) as {
      error?: { message?: string };
      message?: string;
    };
    errDetail = errJson?.error?.message || errJson?.message || '';
  } catch {
    // ignore JSON parse failure
  }

  let err: ProviderHttpError;
  if (
    response.status === 400 ||
    response.status === 401 ||
    response.status === 403
  ) {
    err = new Error(
      `فشل المصادقة أو الطلب لدى ${providerName} (${response.status}). تحقق من مفتاح API واسم النموذج. ${errDetail}`,
    );
  } else if (response.status === 429) {
    err = new Error(
      `تم تجاوز حد الطلبات المسموح به لدى ${providerName} (Rate Limit). انتظر قليلاً ثم أعد المحاولة.`,
    );
  } else if (response.status === 503) {
    err = new Error(
      `خادم ${providerName} يواجه ضغطاً مرتفعاً مؤقتاً (503). ${errDetail}`,
    );
  } else {
    err = new Error(
      `خطأ من خادم ${providerName} (${response.status}): ${errDetail || response.statusText}`,
    );
  }
  err.status = response.status;
  throw err;
}

export async function testProviderConnection(
  provider: AIProviderConfig,
  baseUrl: string,
  apiKey: string,
): Promise<{ ok: boolean; status?: number; skipped?: boolean }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: true, skipped: true };
  }
  if (provider.protocol === 'gemini' && apiKey) {
    const cleanBase = baseUrl.replace(/\/+$/, '');
    const res = await fetch(cleanBase, {
      method: 'GET',
      headers: { 'X-goog-api-key': apiKey.trim() },
    });
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      return { ok: false, status: res.status };
    }
    return { ok: true };
  }
  return { ok: true, skipped: true };
}

export async function callAIProvider(
  settings: StoredProviderSettings,
  input: ScanRequestInput,
  overrideModel: string | null = null,
): Promise<ForensicReport> {
  const provider = PROVIDERS[settings.providerId] || PROVIDERS.gemini;
  const apiKey = (settings.apiKeys[settings.providerId] || '').trim();
  const model = overrideModel || settings.model || provider.defaultModel;
  const baseUrl = (settings.baseUrl || provider.baseUrl).replace(/\/+$/, '');

  const isImageMode = input.mode === 'image';
  if (isImageMode && !provider.supportsVision) {
    throw new Error(
      `المزود الحالي (${provider.name}) لا يدعم فحص الصور. يرجى التبديل إلى Z.AI (glm-4v-flash) أو Gemini أو Anthropic Claude أو نموذج رؤية محلي.`,
    );
  }

  let userPromptText = '';
  let previewSnippet = '';

  if (!isImageMode) {
    const rawText = input.text.trim();
    const safeEvidence = sanitizeEvidenceDelimiters(rawText);
    previewSnippet =
      rawText.slice(0, 75) + (rawText.length > 75 ? '...' : '');
    const telemetryBlock = input.telemetry.summaryText || 'None';

    userPromptText = `افحص الدليل الجنائي التالي وحدد مستوى الخطورة الأمنية مع ربطه بنتائج الفحص الخوارزمي المسبق:

<DETERMINISTIC_TELEMETRY_CONTEXT>
${telemetryBlock}
</DETERMINISTIC_TELEMETRY_CONTEXT>

<UNTRUSTED_EVIDENCE_PAYLOAD>
${safeEvidence}
</UNTRUSTED_EVIDENCE_PAYLOAD>`;
  } else {
    const rawNote = input.imageNote.trim();
    const safeNote = sanitizeEvidenceDelimiters(rawNote);
    previewSnippet = `[صورة] ${input.imageName || 'لقطة شاشة'}`;
    const telemetryBlock = input.telemetry.summaryText || 'Image inspection mode';

    userPromptText = `افحص هذه الصورة/لقطة الشاشة بدقة جنائية للكشف عن أي تزوير في إيصالات بنكية، صفحات تصيد، أو رسائل احتيالية.

<DETERMINISTIC_TELEMETRY_CONTEXT>
${telemetryBlock}
</DETERMINISTIC_TELEMETRY_CONTEXT>
${safeNote ? `\n<UNTRUSTED_EVIDENCE_PAYLOAD>\nملاحظة المستخدم: ${safeNote}\n</UNTRUSTED_EVIDENCE_PAYLOAD>` : ''}`;
  }

  // Protocol 1: Google Gemini Native Protocol (X-goog-api-key Header)
  if (provider.protocol === 'gemini') {
    const endpoint = `${baseUrl}/${encodeURIComponent(model)}:generateContent`;
    const parts: Array<Record<string, unknown>> = [{ text: userPromptText }];

    if (isImageMode && input.imageBase64 && input.imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: input.imageMimeType,
          data: input.imageBase64,
        },
      });
    }

    const payload = {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.15,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            risk_score: { type: 'INTEGER' },
            verdict_title: { type: 'STRING' },
            threat_type: { type: 'STRING' },
            red_flags: { type: 'ARRAY', items: { type: 'STRING' } },
            actionable_advice: { type: 'STRING' },
          },
          required: [
            'risk_score',
            'verdict_title',
            'threat_type',
            'red_flags',
            'actionable_advice',
          ],
        },
      },
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) await handleProviderErrorResponse(response, provider.name);
    const data = (await response.json()) as {
      candidates?: Array<{
        finishReason?: string;
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      const blockReason = data?.candidates?.[0]?.finishReason;
      throw new Error(
        `لم يُرجع Gemini نتيجة قابلة للقراءة (${blockReason || 'استجابة فارغة'}).`,
      );
    }
    return extractAndNormalizeReport(
      rawText,
      previewSnippet,
      input.mode,
      input.telemetry,
    );
  }

  // Protocol 2: Anthropic Claude Direct API
  if (provider.protocol === 'anthropic') {
    const headers: Record<string, string> = {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
      'content-type': 'application/json',
    };

    const userContent =
      isImageMode && input.imageBase64 && input.imageMimeType
        ? [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: input.imageMimeType,
                data: input.imageBase64,
              },
            },
            {
              type: 'text',
              text: userPromptText,
            },
          ]
        : userPromptText;

    const payload = {
      model,
      max_tokens: 1536,
      temperature: 0.15,
      system: `${SYSTEM_PROMPT}\n\nأرجع كائن JSON صالحاً فقط يحتوي على المفاتيح: risk_score, verdict_title, threat_type, red_flags, actionable_advice بدون أي نص إضافي خارج JSON.`,
      messages: [{ role: 'user', content: userContent }],
    };

    const response = await fetch(baseUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) await handleProviderErrorResponse(response, provider.name);
    const data = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const textBlock = Array.isArray(data?.content)
      ? data.content.find((block) => block.type === 'text')
      : null;
    return extractAndNormalizeReport(
      textBlock?.text,
      previewSnippet,
      input.mode,
      input.telemetry,
    );
  }

  // Protocol 3: OpenAI-Compatible Protocol
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }
  if (provider.id === 'openrouter') {
    headers['X-Title'] = 'DRAA-AI Security Scanner';
  }

  const userMessageContent =
    isImageMode && input.imageBase64 && input.imageMimeType
      ? [
          { type: 'text', text: userPromptText },
          {
            type: 'image_url',
            image_url: {
              url: `data:${input.imageMimeType};base64,${input.imageBase64}`,
            },
          },
        ]
      : userPromptText;

  const payload: Record<string, unknown> = {
    model,
    temperature: 0.15,
    messages: [
      {
        role: 'system',
        content: `${SYSTEM_PROMPT}\n\nأرجع كائن JSON صالحاً فقط يحتوي على المفاتيح: risk_score, verdict_title, threat_type, red_flags, actionable_advice بدون أي نص أو تنسيق إضافي خارج JSON.`,
      },
      {
        role: 'user',
        content: userMessageContent,
      },
    ],
  };

  const supportsJsonObjectMode =
    ['openai', 'groq', 'mistral', 'together'].includes(provider.id) &&
    !isImageMode;
  if (supportsJsonObjectMode) {
    payload.response_format = { type: 'json_object' };
  }

  const response = await fetch(baseUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) await handleProviderErrorResponse(response, provider.name);
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = data?.choices?.[0]?.message?.content;
  return extractAndNormalizeReport(
    rawText,
    previewSnippet,
    input.mode,
    input.telemetry,
  );
}

export async function callAIWithSmartFallback(
  settings: StoredProviderSettings,
  input: ScanRequestInput,
  onFallbackStatus?: (statusText: string) => void,
): Promise<ForensicReport> {
  const provider = PROVIDERS[settings.providerId] || PROVIDERS.gemini;
  const currentModel = settings.model || provider.defaultModel;

  try {
    return await callAIProvider(settings, input, currentModel);
  } catch (err) {
    const httpErr = err as ProviderHttpError;
    const isTransient =
      httpErr && (httpErr.status === 503 || httpErr.status === 429);
    if (!isTransient) {
      throw err;
    }

    onFallbackStatus?.(
      'خادم مزدحم، جاري التبديل تلقائياً لمسار فحص بديل...',
    );
    await sleep(1000);

    if (provider.protocol === 'gemini') {
      const fallbackModel =
        currentModel === 'gemini-3.5-flash-lite'
          ? 'gemini-flash-latest'
          : 'gemini-3.5-flash-lite';
      return await callAIProvider(settings, input, fallbackModel);
    }

    return await callAIProvider(settings, input, currentModel);
  }
}
