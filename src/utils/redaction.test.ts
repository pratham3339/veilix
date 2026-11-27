import { describe, it, expect } from 'vitest';
import { sanitizeText, resetPseudonymState } from '@/utils/redaction';
import type { SanitizationMode } from '@/types';

describe('Redaction Engine', () => {
  beforeEach(() => {
    resetPseudonymState();
  });

  describe('Full mask mode', () => {
    it('replaces email with [REDACTED]', () => {
      const result = sanitizeText('Contact john@example.com', 'full');
      expect(result.sanitized).toBe('Contact [REDACTED]');
      expect(result.entityCount).toBe(1);
      expect(result.sanitizedCount).toBe(1);
    });

    it('replaces all detected PII with [REDACTED]', () => {
      const result = sanitizeText(
        'john@example.com +91 98765 43210',
        'full'
      );
      expect(result.sanitized).not.toContain('john@example.com');
      expect(result.sanitized).not.toContain('98765 43210');
      expect(result.sanitized).toContain('[REDACTED]');
    });

    it('handles empty input', () => {
      const result = sanitizeText('', 'full');
      expect(result.sanitized).toBe('');
      expect(result.entityCount).toBe(0);
    });
  });

  describe('Partial mask mode', () => {
    it('masks email preserving domain', () => {
      const result = sanitizeText('john@example.com', 'partial');
      expect(result.sanitized).toBe('j***@example.com');
    });

    it('masks phone preserving last 3 digits', () => {
      const result = sanitizeText('9876543210', 'partial');
      expect(result.sanitized).toBe('XXXXXXX210');
    });

    it('masks credit card preserving last 4 digits', () => {
      // 4532 0151 1283 0366 is Luhn-valid
      const result = sanitizeText('4532 0151 1283 0366', 'partial');
      expect(result.sanitized).toBe('XXXX XXXX XXXX 0366');
    });

    it('masks IPv4 preserving last octet', () => {
      const result = sanitizeText('192.168.1.1', 'partial');
      expect(result.sanitized).toBe('XXX.XXX.XXX.1');
    });
  });

  describe('Pseudonymization mode', () => {
    it('replaces email with EMAIL_01', () => {
      const result = sanitizeText('john@example.com', 'pseudonym');
      expect(result.sanitized).toBe('EMAIL_01');
    });

    it('gives same placeholder for repeated value', () => {
      const result = sanitizeText(
        'john@example.com and john@example.com again',
        'pseudonym'
      );
      const count = (result.sanitized.match(/EMAIL_01/g) || []).length;
      expect(count).toBe(2);
    });

    it('uses separate counters per category', () => {
      const result = sanitizeText(
        'john@example.com 9876543210',
        'pseudonym'
      );
      expect(result.sanitized).toContain('EMAIL_01');
      expect(result.sanitized).toContain('PHONE_01');
    });

    it('resets state between sessions', () => {
      const r1 = sanitizeText('john@example.com', 'pseudonym');
      expect(r1.sanitized).toBe('EMAIL_01');

      resetPseudonymState();
      const r2 = sanitizeText('john@example.com', 'pseudonym');
      expect(r2.sanitized).toBe('EMAIL_01');
    });
  });

  describe('Position-based replacement', () => {
    it('correctly replaces multiple entities without shifting positions', () => {
      const text = 'a@b.com c@d.com';
      const result = sanitizeText(text, 'full');
      expect(result.sanitized).toBe('[REDACTED] [REDACTED]');
    });

    it('preserves text between entities', () => {
      const result = sanitizeText('Hello john@test.com World', 'full');
      expect(result.sanitized).toBe('Hello [REDACTED] World');
    });
  });
});
