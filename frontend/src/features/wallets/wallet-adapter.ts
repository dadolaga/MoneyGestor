import type { ApiWallet } from '@/lib/api/client';

import { walletColor } from './wallet-model';
import type { WalletDraft, WalletPreviewModel } from './wallet-model';

export function walletDraftFromApi(wallet: ApiWallet): WalletDraft | undefined {
    const details = wallet.details;
    if (details == null) return undefined;
    return {
        name: wallet.name,
        color: walletColor(wallet),
        initialBalance: wallet.hasOwnBalance === false ? undefined : wallet.initialValue,
        kind: details.kind,
        currency: details.currency,
        institution: details.institution ?? undefined,
        iban: details.iban ?? undefined,
        lastFour: details.lastFour ?? undefined,
        network: details.network ?? undefined,
        expiry: details.expiry ?? undefined,
        linkedAccountId: details.linkedAccountId ?? undefined,
        creditLimit: details.creditLimit ?? undefined,
        currentSpending: details.currentSpending ?? undefined,
        statementDay: details.statementDay ?? undefined,
        paymentDay: details.paymentDay ?? undefined,
        notes: details.notes ?? undefined,
        shareable: details.shareable,
    };
}

export function walletRequestFromDraft(draft: WalletDraft) {
    const { name, color, initialBalance, ...details } = draft;
    return { name, colorValue: Number.parseInt(color.slice(1), 16), initialValue: initialBalance ?? 0, details };
}

export function toWalletPreviewModels(wallets: ApiWallet[]): WalletPreviewModel[] {
    return wallets.map((wallet) => ({
        id: wallet.id,
        name: wallet.name,
        currentValue: wallet.currentValue,
        isFavorite: wallet.favorite,
        color: walletColor(wallet),
    }));
}
