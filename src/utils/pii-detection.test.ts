import { describe, it, expect } from 'vitest';
import {
  detectPII,
  getCategoryLabel,
  categoryOrder,
} from '@/utils/pii-detection';

describe('PII Detection Engine', () => {
  describe('Email detection', () => {
    it('detects a standard email address', () => {
      const result = detectPII('Contact me at john.doe@example.com');
      const emails = result.filter((e) => e.category === 'email');
      expect(emails.length).toBe(1);
      expect(emails[0].value).toBe('john.doe@example.com');
      expect(emails[0].validationStatus).toBe('valid');
      expect(emails[0].confidence).toBe('high');
    });

    it('detects multiple emails', () => {
      const result = detectPII('a@test.com and b@test.org');
      const emails = result.filter((e) => e.category === 'email');
      expect(emails.length).toBe(2);
    });

    it('does not match invalid email formats', () => {
      const result = detectPII('not-an-email and also@notvalid');
      const emails = result.filter((e) => e.category === 'email');
      expect(emails.length).toBe(0);
    });
  });

  describe('Indian phone number detection', () => {
    it('detects +91 formatted number', () => {
      const result = detectPII('Call +91 98765 43210');
      const phones = result.filter((e) => e.category === 'phone');
      expect(phones.length).toBe(1);
      expect(phones[0].validationStatus).toBe('valid');
    });

    it('detects 10-digit mobile number', () => {
      const result = detectPII('My number is 9876543210');
      const phones = result.filter((e) => e.category === 'phone');
      expect(phones.length).toBe(1);
    });

    it('detects number with 0 prefix', () => {
      const result = detectPII('09876543210');
      const phones = result.filter((e) => e.category === 'phone');
      expect(phones.length).toBe(1);
    });

    it('rejects non-Indian mobile starting digit', () => {
      const result = detectPII('5551234567');
      const phones = result.filter((e) => e.category === 'phone');
      expect(phones.length).toBe(0);
    });
  });

  describe('IPv4 detection', () => {
    it('detects valid IPv4 address', () => {
      const result = detectPII('Server at 192.168.1.1');
      const ips = result.filter((e) => e.category === 'ipv4');
      expect(ips.length).toBe(1);
      expect(ips[0].value).toBe('192.168.1.1');
    });

    it('rejects invalid octets (>255)', () => {
      const result = detectPII('Bad IP 999.1.1.1');
      const ips = result.filter((e) => e.category === 'ipv4');
      expect(ips.length).toBe(0);
    });

    it('detects multiple IPv4 addresses', () => {
      const result = detectPII('10.0.0.1 and 172.16.254.3');
      const ips = result.filter((e) => e.category === 'ipv4');
      expect(ips.length).toBe(2);
    });

    it('rejects leading zero octets', () => {
      const result = detectPII('192.168.01.1');
      const ips = result.filter((e) => e.category === 'ipv4');
      expect(ips.length).toBe(0);
    });
  });

  describe('PAN detection', () => {
    it('detects valid PAN format AAAAA9999A', () => {
      const result = detectPII('PAN: ABCDE1234F');
      const pans = result.filter((e) => e.category === 'pan');
      expect(pans.length).toBe(1);
      expect(pans[0].value).toBe('ABCDE1234F');
      expect(pans[0].validationStatus).toBe('format_only');
    });

    it('rejects lowercase PAN', () => {
      const result = detectPII('abcde1234f');
      const pans = result.filter((e) => e.category === 'pan');
      expect(pans.length).toBe(0);
    });
  });

  describe('Aadhaar-like detection', () => {
    it('detects 12-digit Aadhaar number', () => {
      const result = detectPII('Aadhaar: 1234 5678 9012');
      const aadhars = result.filter((e) => e.category === 'aadhaar');
      expect(aadhars.length).toBe(1);
      expect(aadhars[0].confidence).toBe('low');
      expect(aadhars[0].validationStatus).toBe('format_only');
    });

    it('detects dash-formatted Aadhaar', () => {
      const result = detectPII('Aadhaar: 4321-8765-4321');
      const aadhars = result.filter((e) => e.category === 'aadhaar');
      expect(aadhars.length).toBe(1);
    });

    it('rejects all-same-digit sequences', () => {
      const result = detectPII('1111 1111 1111');
      const aadhars = result.filter((e) => e.category === 'aadhaar');
      expect(aadhars.length).toBe(0);
    });
  });

  describe('Credit card detection', () => {
    it('detects Luhn-valid test card', () => {
      // 4532 0151 1283 0366 is a documented test card that passes Luhn
      const result = detectPII('Card: 4532 0151 1283 0366');
      const cards = result.filter((e) => e.category === 'credit_card');
      expect(cards.length).toBe(1);
      expect(cards[0].validationStatus).toBe('valid');
    });

    it('detects 5500 0000 0000 0004 test card', () => {
      const result = detectPII('Card: 5500 0000 0000 0004');
      const cards = result.filter((e) => e.category === 'credit_card');
      expect(cards.length).toBe(1);
    });

    it('rejects Luhn-invalid card numbers', () => {
      const result = detectPII('Card: 1234 5678 9012 3456');
      const cards = result.filter((e) => e.category === 'credit_card');
      expect(cards.length).toBe(0);
    });
  });

  describe('Overlap resolution', () => {
    it('does not double-count overlapping matches', () => {
      const result = detectPII('Email: test@example.com Phone: +91 98765 43210');
      const categories = result.map((e) => e.category);
      expect(categories).toContain('email');
      expect(categories).toContain('phone');
    });
  });

  describe('Empty input', () => {
    it('returns empty array for empty string', () => {
      expect(detectPII('')).toEqual([]);
      expect(detectPII('   ')).toEqual([]);
    });
  });
});

describe('Category utilities', () => {
  it('returns category labels', () => {
    expect(getCategoryLabel('email')).toBe('Email Address');
    expect(getCategoryLabel('phone')).toBe('Indian Phone Number');
    expect(getCategoryLabel('ipv4')).toBe('IPv4 Address');
    expect(getCategoryLabel('pan')).toBe('PAN (India)');
    expect(getCategoryLabel('aadhaar')).toBe('Aadhaar-like Number');
    expect(getCategoryLabel('credit_card')).toBe('Credit Card Number');
  });

  it('returns category order', () => {
    expect(categoryOrder('email')).toBe(0);
    expect(categoryOrder('credit_card')).toBe(5);
  });
});
