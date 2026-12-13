import { describe, expect, it } from 'vitest';

import { parseLocalizedAmount } from '@/lib/money';
import { apiTransaction, apiTransactionType, apiWallet } from '@/test/api-fixtures';

import { createTransactionDefaults, isCalendarDate, transactionFormValues, transactionRequest } from './transaction-editor-model';

const values = { ...createTransactionDefaults(1, 10), date: '2026-03-15', description: '  Lunch  ', notes: '   ' };

const transaction = apiTransaction({ value: -1500.5 });

describe('transactionRequest', () => {
    it('sends expenses as negative amounts and trims text', () => {
        expect(transactionRequest(values, 12.5)).toEqual({
            description: 'Lunch',
            longDescription: null,
            date: '2026-03-15',
            value: -12.5,
            typeId: 10,
            walletId: 1,
            destinationWalletId: null,
        });
    });

    it('sends income as a positive amount', () => {
        expect(transactionRequest({ ...values, kind: 'income' }, 12.5).value).toBe(12.5);
    });

    it('uses the reserved type and the destination for transfers', () => {
        expect(transactionRequest({ ...values, kind: 'transfer', destinationWalletId: '2' }, 20, 99)).toMatchObject({
            value: 20,
            typeId: 99,
            destinationWalletId: 2,
        });
    });

    it('refuses a transfer without the reserved type', () => {
        expect(() => transactionRequest({ ...values, kind: 'transfer' }, 20)).toThrow();
    });

    it('ignores a destination left over from another kind', () => {
        expect(transactionRequest({ ...values, destinationWalletId: '2' }, 20).destinationWalletId).toBeNull();
    });
});

describe('transactionFormValues', () => {
    it.each(['it', 'en'])('shows an amount that reads back unchanged in %s', (locale) => {
        const form = transactionFormValues(transaction, locale);

        expect(form.kind).toBe('expense');
        expect(parseLocalizedAmount(form.amount, locale)).toBe(1500.5);
    });

    it('recognises transfers by their reserved type', () => {
        const form = transactionFormValues(
            {
                ...transaction,
                value: 20,
                type: apiTransactionType({ id: 99, systemKind: 'Transfer' }),
                destination: apiWallet({ id: 2, name: 'Savings' }),
            },
            'it',
        );

        expect(form).toMatchObject({ kind: 'transfer', destinationWalletId: '2' });
    });
});

describe('isCalendarDate', () => {
    it('rejects dates that do not exist', () => {
        expect(isCalendarDate('2026-02-28')).toBe(true);
        expect(isCalendarDate('2026-02-30')).toBe(false);
    });
});
