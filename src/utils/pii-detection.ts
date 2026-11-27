import type { PIIEntity, PIICategory, CategoryColor } from '@/types';

/**
 * VEILIX PII Detection Engine
 * All processing is client-side. Matched values are never logged to console
 * and never leave the browser.
 */

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ------------------------------------------------------------------ */
/*  Validation helpers                                                */
/* ------------------------------------------------------------------ */

function isLuhnValid(number: string): boolean {
  const digits = number.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits.charAt(i), 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

function isValidIPv4Octet(octet: string): boolean {
  const num = parseInt(octet, 10);
  // Reject leading zeros (e.g., 01, 001) except single "0"
  if (octet.length > 1 && octet.charAt(0) === '0') return false;
  return num >= 0 && num <= 255;
}

function isValidIPv4(candidate: string): boolean {
  const parts = candidate.split('.');
  if (parts.length !== 4) return false;
  return parts.every(isValidIPv4Octet);
}

function isValidPAN(pan: string): boolean {
  // AAAAA9999A - 5 uppercase letters, 4 digits, 1 uppercase letter
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
  return panRegex.test(pan);
}

function isValidAadhaarFormat(candidate: string): boolean {
  const digits = candidate.replace(/\s/g, '-').replace(/-/g, '');
  if (digits.length !== 12) return false;
  if (!/^\d{12}$/.test(digits)) return false;
  // Avoid all-same-digit sequences (common false positives)
  const first = digits.charAt(0);
  if (digits.split('').every((d) => d === first)) return false;
  return true;
}

function isValidEmail(email: string): boolean {
  // Basic structural validation; avoid overly permissive matches
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return false;
  const [local, domain] = email.split('@');
  if (!local || !domain) return false;
  if (local.length > 64) return false;
  const domainParts = domain.split('.');
  if (domainParts.length < 2) return false;
  if (domainParts.some((part) => part.length === 0 || part.length > 63)) return false;
  const tld = domainParts[domainParts.length - 1];
  return tld.length >= 2;
}

/* ------------------------------------------------------------------ */
/*  Boundary checking                                                 */
/* ------------------------------------------------------------------ */

/**
 * Checks that the character immediately before/after a match is not a
 * word character, preventing partial matches inside larger tokens.
 */
function hasWordBoundary(text: string, start: number, end: number): boolean {
  const before = start > 0 ? text.charAt(start - 1) : '';
  const after = end < text.length ? text.charAt(end) : '';
  const isWordChar = (ch: string) => /[\w@.+-]/.test(ch);
  return !isWordChar(before) && !isWordChar(after);
}

function hasDigitBoundary(text: string, start: number, end: number): boolean {
  const before = start > 0 ? text.charAt(start - 1) : '';
  const after = end < text.length ? text.charAt(end) : '';
  return !/\d/.test(before) && !/\d/.test(after);
}

/* ------------------------------------------------------------------ */
/*  Overlap resolution                                                */
/* ------------------------------------------------------------------ */

/**
 * Resolves overlapping matches by keeping the longer, higher-confidence
 * match and discarding contained shorter ones. When equal length, the
 * earlier match wins.
 */
function resolveOverlaps(entities: PIIEntity[]): PIIEntity[] {
  if (entities.length === 0) return entities;

  const sorted = [...entities].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return b.end - a.end; // longer first at same start
  });

  const result: PIIEntity[] = [];
  for (const entity of sorted) {
    const overlaps = result.some(
      (existing) =>
        entity.start < existing.end && entity.end > existing.start
    );
    if (!overlaps) {
      result.push(entity);
    }
  }
  return result.sort((a, b) => a.start - b.start);
}

/* ------------------------------------------------------------------ */
/*  Detectors                                                         */
/* ------------------------------------------------------------------ */

const EMAIL_REGEX =
  /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*/g;

const PAN_REGEX = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;

// Matches 12-16 digit runs that could be card or aadhaar candidates
const DIGIT_RUN_REGEX = /\b[\d\s-]{12,19}\b/g;

// Indian mobile: optional +91 / 91 / 0 prefix, then 10-digit mobile starting
// with 6-9. Supports 3-3-4 and 5-5 digit grouping with spaces/dashes.
const INDIAN_PHONE_REGEX =
  /(?:\+?91[\s\-]?)?(?:0)?[6-9]\d{2}[\s\-]?\d{3}[\s\-]?\d{4}\b|(?:\+?91[\s\-]?)?(?:0)?[6-9]\d{4}[\s\-]?\d{5}\b/g;

// IPv4 candidate pattern (loose, validated strictly after)
const IPV4_CANDIDATE_REGEX = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g;

function detectEmails(text: string): PIIEntity[] {
  const entities: PIIEntity[] = [];
  let match: RegExpExecArray | null;
  EMAIL_REGEX.lastIndex = 0;
  while ((match = EMAIL_REGEX.exec(text)) !== null) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    if (!hasWordBoundary(text, start, end)) continue;
    // Strip trailing punctuation that isn't part of email
    const cleanValue = value.replace(/[.,;:!?)]+$/, '');
    if (!isValidEmail(cleanValue)) continue;
    const cleanEnd = start + cleanValue.length;
    entities.push({
      id: generateId(),
      category: 'email',
      start,
      end: cleanEnd,
      value: cleanValue,
      confidence: 'high',
      validationStatus: 'valid',
    });
  }
  return entities;
}

function detectIndianPhones(text: string): PIIEntity[] {
  const entities: PIIEntity[] = [];
  let match: RegExpExecArray | null;
  INDIAN_PHONE_REGEX.lastIndex = 0;
  while ((match = INDIAN_PHONE_REGEX.exec(text)) !== null) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    if (!hasDigitBoundary(text, start, end)) continue;
    // Normalize: extract just the digits to validate length
    const digitsOnly = value.replace(/\D/g, '');
    // Should be 10 digits (mobile) or 12/13 with +91/91 prefix
    if (digitsOnly.length < 10) continue;
    const mobileDigits = digitsOnly.slice(-10);
    if (!/^[6-9]\d{9}$/.test(mobileDigits)) continue;
    entities.push({
      id: generateId(),
      category: 'phone',
      start,
      end,
      value,
      confidence: 'high',
      validationStatus: 'valid',
    });
  }
  return entities;
}

function detectIPv4(text: string): PIIEntity[] {
  const entities: PIIEntity[] = [];
  let match: RegExpExecArray | null;
  IPV4_CANDIDATE_REGEX.lastIndex = 0;
  while ((match = IPV4_CANDIDATE_REGEX.exec(text)) !== null) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    if (!hasWordBoundary(text, start, end)) continue;
    if (!isValidIPv4(value)) continue;
    // Avoid matching version-like numbers (e.g., 1.2.3.4 in "v1.2.3.4")
    const before = start > 0 ? text.charAt(start - 1) : '';
    if (/[a-zA-Z]/.test(before)) continue;
    entities.push({
      id: generateId(),
      category: 'ipv4',
      start,
      end,
      value,
      confidence: 'medium',
      validationStatus: 'valid',
    });
  }
  return entities;
}

function detectPAN(text: string): PIIEntity[] {
  const entities: PIIEntity[] = [];
  let match: RegExpExecArray | null;
  PAN_REGEX.lastIndex = 0;
  while ((match = PAN_REGEX.exec(text)) !== null) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    if (!hasWordBoundary(text, start, end)) continue;
    if (!isValidPAN(value)) continue;
    entities.push({
      id: generateId(),
      category: 'pan',
      start,
      end,
      value,
      confidence: 'medium',
      validationStatus: 'format_only',
    });
  }
  return entities;
}

function detectAadhaar(text: string): PIIEntity[] {
  const entities: PIIEntity[] = [];
  // Match 12 digits possibly separated by spaces or dashes in groups of 4
  const patterns = [
    /\b\d{4}[\s\-]\d{4}[\s\-]\d{4}\b/g,
    /\b\d{12}\b/g,
  ];

  for (const regex of patterns) {
    let match: RegExpExecArray | null;
    regex.lastIndex = 0;
    while ((match = regex.exec(text)) !== null) {
      const value = match[0];
      const start = match.index;
      const end = start + value.length;
      if (!hasDigitBoundary(text, start, end)) continue;
      if (!isValidAadhaarFormat(value)) continue;
      entities.push({
        id: generateId(),
        category: 'aadhaar',
        start,
        end,
        value,
        confidence: 'low',
        validationStatus: 'format_only',
      });
    }
  }
  return entities;
}

function detectCreditCards(text: string): PIIEntity[] {
  const entities: PIIEntity[] = [];
  let match: RegExpExecArray | null;
  DIGIT_RUN_REGEX.lastIndex = 0;
  while ((match = DIGIT_RUN_REGEX.exec(text)) !== null) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    if (!hasDigitBoundary(text, start, end)) continue;

    const digitsOnly = value.replace(/\D/g, '');
    if (digitsOnly.length < 13 || digitsOnly.length > 19) continue;

    // Luhn validation
    if (!isLuhnValid(digitsOnly)) continue;

    // Avoid UUIDs and other non-card numeric sequences
    if (/[a-fA-F]/.test(value)) continue;

    entities.push({
      id: generateId(),
      category: 'credit_card',
      start,
      end,
      value,
      confidence: 'medium',
      validationStatus: 'valid',
    });
  }
  return entities;
}

/* ------------------------------------------------------------------ */
/*  Public API                                                        */
/* ------------------------------------------------------------------ */

const DETECTORS = [
  detectEmails,
  detectIndianPhones,
  detectIPv4,
  detectPAN,
  detectAadhaar,
  detectCreditCards,
];

export function detectPII(text: string): PIIEntity[] {
  if (!text || text.length === 0) return [];

  let allEntities: PIIEntity[] = [];
  for (const detector of DETECTORS) {
    allEntities = allEntities.concat(detector(text));
  }

  // Remove exact duplicates (same category, same span, same value)
  const seen = new Set<string>();
  const unique: PIIEntity[] = [];
  for (const entity of allEntities) {
    const key = `${entity.category}:${entity.start}:${entity.end}:${entity.value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(entity);
  }

  // Resolve overlaps
  const resolved = resolveOverlaps(unique);

  return resolved;
}

export function getCategoryColor(category: PIICategory): CategoryColor {
  const map: Record<PIICategory, CategoryColor> = {
    email: { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', dot: '#2563eb' },
    phone: { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0', dot: '#16a34a' },
    ipv4: { bg: '#fffbeb', text: '#92400e', border: '#fde68a', dot: '#d97706' },
    pan: { bg: '#faf5ff', text: '#6b21a8', border: '#e9d5ff', dot: '#7c3aed' },
    aadhaar: { bg: '#fef2f2', text: '#b91c1c', border: '#fee2e2', dot: '#dc2626' },
    credit_card: { bg: '#fdf2f8', text: '#9d174d', border: '#fce7f3', dot: '#be185d' },
  };
  return map[category];
}

export function getCategoryLabel(category: PIICategory): string {
  const labels: Record<PIICategory, string> = {
    email: 'Email Address',
    phone: 'Indian Phone Number',
    ipv4: 'IPv4 Address',
    pan: 'PAN (India)',
    aadhaar: 'Aadhaar-like Number',
    credit_card: 'Credit Card Number',
  };
  return labels[category];
}

export function categoryOrder(category: PIICategory): number {
  const order: Record<PIICategory, number> = {
    email: 0,
    phone: 1,
    ipv4: 2,
    pan: 3,
    aadhaar: 4,
    credit_card: 5,
  };
  return order[category];
}
