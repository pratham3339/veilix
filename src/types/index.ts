import type { ComponentType } from 'react';

export const APP_NAME = 'VEILIX';
export const APP_TAGLINE = 'Privacy Without Compromise';
export const APP_VERSION = '1.0.0';

export type PIICategory =
  | 'email'
  | 'phone'
  | 'ipv4'
  | 'pan'
  | 'aadhaar'
  | 'credit_card';

export interface PIIEntity {
  id: string;
  category: PIICategory;
  start: number;
  end: number;
  value: string;
  confidence: 'high' | 'medium' | 'low';
  validationStatus: 'valid' | 'format_only' | 'invalid';
}

export interface SanitizationResult {
  original: string;
  sanitized: string;
  entities: PIIEntity[];
  entityCount: number;
  sanitizedCount: number;
  mode: SanitizationMode;
  processingTimeMs: number;
}

export type SanitizationMode = 'full' | 'partial' | 'pseudonym';

export interface AuditEntry {
  id: string;
  documentName: string;
  processedAt: string;
  entityCount: number;
  sanitizedCount: number;
  mode: SanitizationMode;
  status: 'completed' | 'error' | 'cleared';
  charCount: number;
  categoryDistribution: Record<PIICategory, number>;
}

export interface AppState {
  documentsProcessed: number;
  piiEntitiesDetected: number;
  entitiesSanitized: number;
  categoryDistribution: Record<PIICategory, number>;
  modeUsage: Record<SanitizationMode, number>;
  recentActivity: Array<{
    id: string;
    action: string;
    timestamp: string;
    details: string;
  }>;
}

export type Theme = 'light' | 'dark' | 'system';

export interface Settings {
  theme: Theme;
  defaultMode: SanitizationMode;
}

export interface ProcessingOptions {
  mode: SanitizationMode;
  preserveStructure: boolean;
}

export interface CategoryColor {
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}
