export type AIProtocol = 'gemini' | 'openai' | 'anthropic';

export type ScanMode = 'text' | 'image';

export type TriggerSeverity = 'critical' | 'high' | 'medium';

export interface AIProviderConfig {
  id: string;
  name: string;
  protocol: AIProtocol;
  baseUrl: string;
  models: string[];
  defaultModel: string;
  supportsVision: boolean;
  requiresKey: boolean;
  helpNote: string;
}

export interface StoredProviderSettings {
  providerId: string;
  model: string;
  baseUrl: string;
  apiKeys: Record<string, string>;
  customUrls: Record<string, string>;
}

export interface TelemetryTrigger {
  id: string;
  label: string;
  severity: TriggerSeverity;
  detail: string;
}

export interface HardSecurityTelemetry {
  domains: string[];
  urls: string[];
  triggers: TelemetryTrigger[];
  minRiskFloor: number;
  summaryText: string;
}

export interface ForensicReport {
  id: string;
  mode: ScanMode;
  isAlgorithmicOnly: boolean;
  snippet: string;
  timestamp: string;
  risk_score: number;
  verdict_title: string;
  threat_type: string;
  red_flags: string[];
  actionable_advice: string;
  telemetry: {
    domains: string[];
    urls: string[];
    triggers: TelemetryTrigger[];
  };
}
