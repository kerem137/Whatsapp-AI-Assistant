import { describe, it, expect } from 'vitest';
import {
    validateAndFormatPhone,
    validateEmail,
    formatPhoneForDisplay,
    truncate,
    normalizeTurkish,
    matchKeywords,
    maskSensitiveInfo
} from '@/lib/utils/index';

describe('Utility Functions', () => {

    describe('validateAndFormatPhone', () => {
        it('should format 05XX numbers to 905XX', () => {
            expect(validateAndFormatPhone('0532 123 45 67')).toBe('905321234567');
        });

        it('should format 5XX numbers to 905XX', () => {
            expect(validateAndFormatPhone('5321234567')).toBe('905321234567');
        });

        it('should format +90 numbers to 905XX', () => {
            expect(validateAndFormatPhone('+90 532 123 4567')).toBe('905321234567');
        });

        it('should return null for invalid lengths', () => {
            expect(validateAndFormatPhone('12345')).toBeNull();
            expect(validateAndFormatPhone('0532123456789')).toBeNull();
        });
    });

    describe('validateEmail', () => {
        it('should validate correct emails', () => {
            expect(validateEmail('test@example.com')).toBe(true);
            expect(validateEmail('user.name+tag@domain.co.uk')).toBe(true);
        });

        it('should invalidate incorrect emails', () => {
            expect(validateEmail('test@')).toBe(false);
            expect(validateEmail('test@example')).toBe(false);
            expect(validateEmail('not an email')).toBe(false);
        });
    });

    describe('formatPhoneForDisplay', () => {
        it('should format 905XX numbers properly', () => {
            expect(formatPhoneForDisplay('905321234567')).toBe('+90 532 123 45 67');
        });

        it('should return unchanged if length is not 12', () => {
            expect(formatPhoneForDisplay('90532123456')).toBe('90532123456');
        });
    });

    describe('truncate', () => {
        it('should truncate strings exceeding maxLength', () => {
            expect(truncate('Hello World', 5)).toBe('He...');
        });

        it('should not truncate strings within maxLength', () => {
            expect(truncate('Hello', 5)).toBe('Hello');
            expect(truncate('Hello', 10)).toBe('Hello');
        });
    });

    describe('normalizeTurkish', () => {
        it('should lowercase and replace Turkish chars', () => {
            expect(normalizeTurkish('Çalışan Örnek İşi Ğüvenli Şekilde')).toBe('calisan ornek isi guvenli sekilde');
        });
    });

    describe('matchKeywords', () => {
        it('should match keywords ignoring case and Turkish chars', () => {
            const text = 'Bu bir kargo iade talebidir.';
            const keywords = ['Kargo', 'İADE'];
            expect(matchKeywords(text, keywords)).toBe(true);
        });

        it('should return false if no keywords match', () => {
            const text = 'Bu bir şikayet talebidir.';
            const keywords = ['Kargo', 'İade'];
            expect(matchKeywords(text, keywords)).toBe(false);
        });
    });

    describe('maskSensitiveInfo', () => {
        it('should mask emails', () => {
            expect(maskSensitiveInfo('My email is user@example.com')).toBe('My email is us***@example.com');
        });

        it('should mask phone numbers', () => {
            expect(maskSensitiveInfo('Call me at 05321234567')).toBe('Call me at 0532 *** ** **');
            expect(maskSensitiveInfo('Call me at +90 532 123 45 67')).toBe('Call me at +90 532 *** ** **');
        });
    });

});
