import { describe, expect, it } from 'vitest';

import { walletDraftFromForm, walletFormDefaults } from './wallet-form';
import type { WalletFormValues } from './wallet-form';
import type { WalletKind } from './wallet-model';

const account = { id: 4, name: 'Main', currency: 'EUR', shareable: true } as const;

function formValues(kind: WalletKind, overrides: Partial<WalletFormValues> = {}) {
    return {
        ...walletFormDefaults(undefined, String),
        name: '  Wallet  ',
        institution: ' Bank ',
        initialBalance: '1.500',
        iban: 'it60 x054 2811',
        lastFour: '1234',
        expiry: '2030-05',
        creditLimit: '2.000,50',
        currentSpending: '12,50',
        statementDay: '5',
        paymentDay: '20',
        notes: '   ',
        ...overrides,
        kind,
    };
}

describe('walletDraftFromForm', () => {
    it('reads the balance in the active language and normalises text', () => {
        expect(walletDraftFromForm(formValues('bank'), undefined, 'it')).toEqual({
            kind: 'bank',
            name: 'Wallet',
            color: '#ef2850',
            currency: 'EUR',
            shareable: false,
            institution: 'Bank',
            initialBalance: 1500,
            iban: 'IT60X0542811',
        });
    });

    it('drops bank and card fields from a cash wallet', () => {
        const draft = walletDraftFromForm(formValues('cash'), undefined, 'it');

        expect(Object.keys(draft).filter((key) => draft[key as keyof typeof draft] !== undefined).sort()).toEqual([
            'color',
            'currency',
            'initialBalance',
            'kind',
            'name',
            'shareable',
        ]);
    });

    it('links a debit card to its account and inherits its sharing', () => {
        const draft = walletDraftFromForm(formValues('debit'), account, 'it');

        expect(draft).toMatchObject({ linkedAccountId: 4, shareable: true, lastFour: '1234', expiry: '2030-05' });
        expect(draft).not.toHaveProperty('initialBalance');
        expect(draft).not.toHaveProperty('creditLimit');
    });

    it('converts credit card amounts and days', () => {
        const draft = walletDraftFromForm(formValues('credit'), account, 'it');

        expect(draft).toMatchObject({ creditLimit: 2000.5, currentSpending: 12.5, statementDay: 5, paymentDay: 20 });
        expect(draft.shareable).toBe(false);
    });
});

describe('walletFormDefaults', () => {
    it('starts from a bank account with a zero balance', () => {
        expect(walletFormDefaults(undefined, String)).toMatchObject({ kind: 'bank', initialBalance: '0', creditLimit: '' });
    });

    it('leaves the kind empty when an existing wallet has none', () => {
        expect(walletFormDefaults({ id: 1, name: 'Old' }, String)).toMatchObject({ kind: '', name: 'Old' });
    });

    it('fills the form from an existing wallet', () => {
        const defaults = walletFormDefaults({ id: 1, kind: 'credit', linkedAccountId: 4, creditLimit: 1500, statementDay: 5 }, String);

        expect(defaults).toMatchObject({ kind: 'credit', linkedAccountId: '4', creditLimit: '1500', statementDay: '5' });
    });
});
