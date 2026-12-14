'use client';

import { useLocale, useTranslations } from 'next-intl';

import { parseLocalizedAmount } from '@/lib/money';

export function useWalletFieldRules() {
    const t = useTranslations('CreateWallet');
    const locale = useLocale();

    const requiredText = {
        validate: (value: unknown) =>
            (typeof value === 'string' && value.trim().length > 0) || t('validation.required'),
    };
    const amountRules = (nonNegative = false) => ({
        required: t('validation.required'),
        validate: (value: unknown) => {
            if (typeof value !== 'string') return t('validation.amount');
            const amount = parseLocalizedAmount(value, locale);
            const valid =
                /^[+\-\d.,\s]+$/.test(value) &&
                amount !== undefined &&
                Math.abs(amount * 100 - Math.round(amount * 100)) < 0.000001;
            if (!valid) return t('validation.amount');
            return !nonNegative || (amount !== undefined && amount >= 0) || t('validation.nonNegative');
        },
    });
    const dayRules = {
        required: t('validation.required'),
        validate: (value: unknown) =>
            (typeof value === 'string' && /^(?:[1-9]|[12]\d|3[01])$/.test(value)) || t('validation.day'),
    };

    return { requiredText, amountRules, dayRules };
}
