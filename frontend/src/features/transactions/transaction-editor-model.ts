import dayjs from 'dayjs';

import type { ApiTransaction, TransactionCreate } from '@/lib/api/client';
import { formatAmountInput } from '@/lib/money';

export type MovementKind = 'income' | 'expense' | 'transfer';

export interface TransactionFormValues {
    kind: MovementKind;
    amount: string;
    date: string;
    walletId: string;
    destinationWalletId: string;
    typeId: string;
    description: string;
    notes: string;
    recurring: boolean;
}

export function createTransactionDefaults(walletId?: number, typeId?: number): TransactionFormValues {
    return {
        kind: 'expense',
        amount: '',
        date: dayjs().format('YYYY-MM-DD'),
        walletId: walletId === undefined ? '' : String(walletId),
        destinationWalletId: '',
        typeId: typeId === undefined ? '' : String(typeId),
        description: '',
        notes: '',
        recurring: false,
    };
}

export function isCalendarDate(value: string) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs(value).isValid() && dayjs(value).format('YYYY-MM-DD') === value;
}

export function transactionFormValues(transaction: ApiTransaction, locale: string): TransactionFormValues {
    const isTransfer = transaction.type.systemKind === 'Transfer';
    return {
        ...createTransactionDefaults(transaction.wallet.id, transaction.type.id),
        kind: isTransfer ? 'transfer' : transaction.value > 0 ? 'income' : 'expense',
        amount: formatAmountInput(Math.abs(transaction.value), locale),
        date: transaction.date,
        description: transaction.description ?? '',
        notes: transaction.longDescription ?? '',
        destinationWalletId: transaction.destination ? String(transaction.destination.id) : '',
    };
}

/** Expenses are sent as negative amounts; transfers use the reserved type and a positive amount. */
export function transactionRequest(values: TransactionFormValues, amount: number, transferTypeId?: number): TransactionCreate {
    const isTransfer = values.kind === 'transfer';
    if (isTransfer && transferTypeId === undefined) throw new Error('A transfer requires the reserved transaction type.');
    return {
        description: values.description.trim() || null,
        longDescription: values.notes.trim() || null,
        date: values.date,
        value: values.kind === 'expense' ? -amount : amount,
        typeId: isTransfer ? transferTypeId! : Number(values.typeId),
        walletId: Number(values.walletId),
        destinationWalletId: isTransfer ? Number(values.destinationWalletId) : null,
    };
}
