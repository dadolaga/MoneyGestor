import { describe, expect, it } from 'vitest';

import { parseLocalizedAmount } from '@/lib/money';

describe('parseLocalizedAmount', () => {
    it('normalizes an Italian amount into a neutral number', () => {
        expect(parseLocalizedAmount('1.234,50 €', 'it')).toBe(1234.5);
    });

    it('normalizes an English amount into a neutral number', () => {
        expect(parseLocalizedAmount('1,234.50', 'en')).toBe(1234.5);
    });

    it.each([
        ['1.500', 'it', 1500],
        ['1.234.567', 'it', 1234567],
        ['1.500 €', 'it', 1500],
        ['1,500', 'en', 1500],
        ['-1.500', 'it', -1500],
    ])('reads %s in %s as thousands', (value, locale, expected) => {
        expect(parseLocalizedAmount(value, locale)).toBe(expected);
    });

    it.each([
        ['12.50', 'it', 12.5],
        ['12,50', 'en', 12.5],
        ['0.500', 'it', 0.5],
        ['1,500', 'it', 1.5],
    ])('keeps %s in %s as a decimal amount', (value, locale, expected) => {
        expect(parseLocalizedAmount(value, locale)).toBe(expected);
    });

    it('rejects malformed values without applying a domain validation rule', () => {
        expect(parseLocalizedAmount('one euro', 'en')).toBeUndefined();
    });
});
