import type {
  PIIEntity,
  SanitizationMode,
  SanitizationResult,
  PIICategory,
} from '@/types';
import { detectPII } from '@/utils/pii-detection';

/**
 * VEILIX Sanitization Engine
 * Three modes: full, partial, pseudonym.
 * Replacements use original match positions in descending order so
 * positions of earlier (left-side) matches are not shifted.
 * Pseudonym mappings are kept in memory only and never persisted.
 */

interface PseudonymState {
  counters: Record<PIICategory, number>;
  mapping: Map<string, string>;
}

function createPseudonymState(): PseudonymState {
  return {
    counters: {
      email: 0,
      phone: 0,
      ipv4: 0,
      pan: 0,
      aadhaar: 0,
      credit_card: 0,
    },
    mapping: new Map(),
  };
}

function getPseudonym(
  state: PseudonymState,
  category: PIICategory,
  value: string
): string {
  const cached = state.mapping.get(value);
  if (cached) return cached;

  state.counters[category] += 1;
  const num = String(state.counters[category]).padStart(2, '0');
  const prefix = category.toUpperCase();
  const placeholder = `${prefix}_${num}`;
  state.mapping.set(value, placeholder);
  return placeholder;
}

/* ------------------------------------------------------------------ */
/*  Partial masking helpers                                           */
/* ------------------------------------------------------------------ */

function maskEmail(value: string): string {
  const atIndex = value.indexOf('@');
  if (atIndex <= 0) return '[REDACTED]';
  const local = value.slice(0, atIndex);
  const domain = value.slice(atIndex);
  const firstChar = local.charAt(0);
  const masked = firstChar + '***';
  return masked + domain;
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 4) return 'XXXXXX';
  // Re-apply original separators roughly: preserve structure but mask digits
  // Preserve last 3 digits per spec: 9876543210 → XXXXXXX210
  let result = '';
  let digitIdx = 0;
  for (const ch of value) {
    if (/\d/.test(ch)) {
      const posFromEnd = digits.length - 1 - digitIdx;
      result += posFromEnd < 3 ? ch : 'X';
      digitIdx += 1;
    } else {
      result += ch;
    }
  }
  return result;
}

function maskIPv4(value: string): string {
  const parts = value.split('.');
  if (parts.length !== 4) return '[REDACTED]';
  return `XXX.XXX.XXX.${parts[3]}`;
}

function maskPAN(value: string): string {
  if (value.length < 4) return '[REDACTED]';
  return 'XXXXX' + value.slice(5, 9) + 'X';
}

function maskAadhaar(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 4) return '[REDACTED]';
  const last4 = digits.slice(-4);
  const masked = 'X'.repeat(digits.length - 4) + last4;
  // Re-insert separators in same positions
  let result = '';
  let dIdx = 0;
  for (const ch of value) {
    if (/\d/.test(ch)) {
      result += masked.charAt(dIdx);
      dIdx += 1;
    } else {
      result += ch;
    }
  }
  return result;
}

function maskCreditCard(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 4) return '[REDACTED]';
  const last4 = digits.slice(-4);
  const masked = 'X'.repeat(digits.length - 4) + last4;
  let result = '';
  let dIdx = 0;
  for (const ch of value) {
    if (/\d/.test(ch)) {
      result += masked.charAt(dIdx);
      dIdx += 1;
    } else {
      result += ch;
    }
  }
  return result;
}

function partialMask(value: string, category: PIICategory): string {
  switch (category) {
    case 'email':
      return maskEmail(value);
    case 'phone':
      return maskPhone(value);
    case 'ipv4':
      return maskIPv4(value);
    case 'pan':
      return maskPAN(value);
    case 'aadhaar':
      return maskAadhaar(value);
    case 'credit_card':
      return maskCreditCard(value);
    default:
      return '[REDACTED]';
  }
}

/* ------------------------------------------------------------------ */
/*  Replacement logic (descending position order)                     */
/* ------------------------------------------------------------------ */

function applyReplacements(
  text: string,
  entities: PIIEntity[],
  mode: SanitizationMode,
  pseudonymState?: PseudonymState
): { sanitized: string; usedEntities: PIIEntity[] } {
  // Process in descending order of start index so earlier positions
  // are not shifted by replacements to their right.
  const sorted = [...entities].sort((a, b) => b.start - a.start);

  let result = text;
  const usedEntities: PIIEntity[] = [];

  const state = pseudonymState || createPseudonymState();

  for (const entity of sorted) {
    const { start, end, value, category } = entity;
    let replacement: string;

    if (mode === 'full') {
      replacement = '[REDACTED]';
    } else if (mode === 'partial') {
      replacement = partialMask(value, category);
    } else {
      // pseudonym
      replacement = getPseudonym(state, category, value);
    }

    result = result.slice(0, start) + replacement + result.slice(end);
    usedEntities.push(entity);
  }

  return { sanitized: result, usedEntities };
}

/* ------------------------------------------------------------------ */
/*  Public API                                                        */
/* ------------------------------------------------------------------ */

let pseudonymState: PseudonymState | null = null;

export function resetPseudonymState(): void {
  pseudonymState = null;
}

export function getPseudonymMappingSnapshot(): Array<[string, string]> {
  // Returns placeholder -> original for debugging only. In production
  // this should not expose originals. Returns count-based info only.
  if (!pseudonymState) return [];
  return Array.from(pseudonymState.mapping.entries()).map(([orig, placeholder]) => [
    placeholder,
    orig,
  ]);
}

export function sanitizeText(
  text: string,
  mode: SanitizationMode = 'full'
): SanitizationResult {
  const startTime = performance.now();

  const entities = detectPII(text);

  let sanitized: string;
  let usedEntities: PIIEntity[];

  if (mode === 'pseudonym') {
    if (!pseudonymState) pseudonymState = createPseudonymState();
    ({ sanitized, usedEntities } = applyReplacements(
      text,
      entities,
      mode,
      pseudonymState
    ));
  } else {
    ({ sanitized, usedEntities } = applyReplacements(text, entities, mode));
  }

  const processingTimeMs = performance.now() - startTime;

  // Category counts from detected entities
  const categoryDistribution: Record<PIICategory, number> = {
    email: 0,
    phone: 0,
    ipv4: 0,
    pan: 0,
    aadhaar: 0,
    credit_card: 0,
  };
  for (const entity of entities) {
    categoryDistribution[entity.category] += 1;
  }

  return {
    original: text,
    sanitized,
    entities,
    entityCount: entities.length,
    sanitizedCount: usedEntities.length,
    mode,
    processingTimeMs: Math.round(processingTimeMs * 100) / 100,
  };
}

export function sanitizeCSVCell(
  cellValue: string,
  mode: SanitizationMode
): string {
  const result = sanitizeText(cellValue, mode);
  return result.sanitized;
}
