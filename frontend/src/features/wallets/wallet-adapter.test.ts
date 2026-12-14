import { describe, expect, it } from 'vitest';

import { apiWallet } from '@/test/api-fixtures';

import { toWalletPreviewModels, walletDraftFromApi, walletRequestFromDraft } from './wallet-adapter';

describe('wallet adapter', () => {
    it('maps API wallets to preview models', () => {
        expect(toWalletPreviewModels([apiWallet({ favorite: true, color: { id: 1, name: null, value: 0xabc } })])).toEqual([
            { id: 1, name: 'Main', currentValue: 1250, isFavorite: true, color: '#000abc' },
        ]);
    });

    it('has no draft for a wallet without details', () => {
        expect(walletDraftFromApi(apiWallet({ details: null }))).toBeUndefined();
    });

    it('does not expose an initial balance for wallets that do not own one', () => {
        const draft = walletDraftFromApi(
            apiWallet({
                hasOwnBalance: false,
                details: { kind: 'debit', currency: 'EUR', linkedAccountId: 4, iban: null, shareable: true },
            }),
        );

        expect(draft).toMatchObject({ kind: 'debit', linkedAccountId: 4, shareable: true });
        expect(draft?.initialBalance).toBeUndefined();
        expect(draft?.iban).toBeUndefined();
    });

    it('builds the request with a numeric colour and a zero default balance', () => {
        expect(
            walletRequestFromDraft({
                kind: 'credit',
                name: 'Card',
                color: '#123abc',
                currency: 'EUR',
                creditLimit: 1500,
                shareable: false,
            }),
        ).toEqual({
            name: 'Card',
            colorValue: 0x123abc,
            initialValue: 0,
            details: { kind: 'credit', currency: 'EUR', creditLimit: 1500, shareable: false },
        });
    });
});
