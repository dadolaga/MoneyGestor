'use client';

import { useFormatter } from 'next-intl';

/** Formats an EUR amount in the active language. */
export function useMoneyFormatter() {
    const format = useFormatter();

    return (value: number, options?: { signDisplay: 'always' }) =>
        format.number(value, { style: 'currency', currency: 'EUR', ...options });
}
