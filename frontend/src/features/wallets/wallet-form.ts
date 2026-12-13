import { parseLocalizedAmount } from '@/lib/money';

import { hasOwnBalance } from './wallet-model';
import type { CardNetwork, WalletAccount, WalletDraft, WalletKind } from './wallet-model';

export interface WalletFormValues {
    kind: WalletKind | '';
    name: string;
    institution: string;
    color: string;
    initialBalance: string;
    iban: string;
    lastFour: string;
    network: CardNetwork;
    expiry: string;
    linkedAccountId: string;
    creditLimit: string;
    currentSpending: string;
    statementDay: string;
    paymentDay: string;
    notes: string;
    shareable: boolean;
}

export type EditedWallet = Partial<WalletDraft> & { id: number };

export const walletColors = [
    { value: '#ef2850', className: 'bg-[#ef2850]', name: 'red' },
    { value: '#f97316', className: 'bg-[#f97316]', name: 'orange' },
    { value: '#facc15', className: 'bg-[#facc15]', name: 'yellow' },
    { value: '#10b981', className: 'bg-[#10b981]', name: 'green' },
    { value: '#3b82f6', className: 'bg-[#3b82f6]', name: 'blue' },
    { value: '#8b5cf6', className: 'bg-[#8b5cf6]', name: 'purple' },
    { value: '#f472b6', className: 'bg-[#f472b6]', name: 'pink' },
    { value: '#64748b', className: 'bg-[#64748b]', name: 'grey' },
];

export const walletServerFields: Record<string, keyof WalletFormValues> = {
    name: 'name',
    color: 'color',
    colorid: 'color',
    colorvalue: 'color',
    kind: 'kind',
    currency: 'kind',
    institution: 'institution',
    initialvalue: 'initialBalance',
    iban: 'iban',
    lastfour: 'lastFour',
    network: 'network',
    expiry: 'expiry',
    linkedaccountid: 'linkedAccountId',
    creditlimit: 'creditLimit',
    currentspending: 'currentSpending',
    statementday: 'statementDay',
    paymentday: 'paymentDay',
    notes: 'notes',
    shareable: 'shareable',
};
export const walletServerReasons: Record<string, string> = {
    required: 'validation.required',
    invalid_kind: 'validation.kind',
    invalid_currency: 'validation.currency',
    invalid_color: 'validation.color',
    invalid_account: 'validation.account',
    invalid_iban: 'validation.iban',
    invalid_network: 'validation.network',
    invalid_last_four: 'validation.lastFour',
    invalid_expiry: 'validation.expiry',
    invalid_amount: 'validation.serverAmount',
    invalid_day: 'validation.day',
    too_long: 'validation.notes',
    not_applicable: 'validation.incompatibleFields',
    inapplicable_card_fields: 'validation.incompatibleFields',
    inapplicable_credit_fields: 'validation.incompatibleFields',
    immutable_kind: 'validation.immutableKind',
};

export function isCardKind(kind: WalletKind | '') {
    return kind === 'prepaid' || kind === 'debit' || kind === 'credit';
}

export function needsLinkedAccount(kind: WalletKind | '') {
    return kind === 'debit' || kind === 'credit';
}

export function walletFormDefaults(wallet: EditedWallet | undefined, formatAmount: (value: number) => string): WalletFormValues {
    const amountText = (value: number | undefined, fallback = '') => (value === undefined ? fallback : formatAmount(value));
    return {
        kind: wallet === undefined ? 'bank' : (wallet.kind ?? ''),
        name: wallet?.name ?? '',
        institution: wallet?.institution ?? '',
        color: wallet?.color ?? walletColors[0].value,
        initialBalance: amountText(wallet?.initialBalance, '0'),
        iban: wallet?.iban ?? '',
        lastFour: wallet?.lastFour ?? '',
        network: wallet?.network ?? 'visa',
        expiry: wallet?.expiry ?? '',
        linkedAccountId: wallet?.linkedAccountId?.toString() ?? '',
        creditLimit: amountText(wallet?.creditLimit),
        currentSpending: amountText(wallet?.currentSpending, '0'),
        statementDay: wallet?.statementDay?.toString() ?? '',
        paymentDay: wallet?.paymentDay?.toString() ?? '',
        notes: wallet?.notes ?? '',
        shareable: wallet?.shareable ?? false,
    };
}

/** Keeps only the fields that apply to the selected kind; values are already validated by the form. */
export function walletDraftFromForm(
    values: WalletFormValues & { kind: WalletKind },
    linkedAccount: WalletAccount | undefined,
    locale: string,
): WalletDraft {
    const { kind } = values;
    const draft: WalletDraft = {
        kind,
        name: values.name.trim(),
        color: values.color,
        currency: linkedAccount?.currency ?? 'EUR',
        shareable: kind === 'debit' ? Boolean(linkedAccount?.shareable) : values.shareable,
        notes: values.notes.trim() || undefined,
    };
    if (kind !== 'cash') draft.institution = values.institution.trim();
    if (hasOwnBalance(kind)) draft.initialBalance = parseLocalizedAmount(values.initialBalance, locale);
    if (kind === 'bank' || kind === 'prepaid') draft.iban = values.iban.replace(/\s/g, '').toUpperCase() || undefined;
    if (isCardKind(kind)) {
        draft.lastFour = values.lastFour || undefined;
        draft.network = values.network;
        draft.expiry = values.expiry || undefined;
    }
    if (needsLinkedAccount(kind)) draft.linkedAccountId = linkedAccount?.id;
    if (kind === 'credit') {
        draft.creditLimit = parseLocalizedAmount(values.creditLimit, locale);
        draft.currentSpending = parseLocalizedAmount(values.currentSpending, locale);
        draft.statementDay = Number(values.statementDay);
        draft.paymentDay = Number(values.paymentDay);
    }
    return draft;
}
