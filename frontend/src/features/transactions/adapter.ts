import type { ApiTransaction } from '@/lib/api/client';

import type { TransactionViewModel } from './model';

export function toTransactionViewModels(transactions: ApiTransaction[]): TransactionViewModel[] {
    return transactions.map((transaction) => ({
        id: transaction.id,
        description: transaction.description,
        date: transaction.date,
        walletName: transaction.wallet.name,
        value: transaction.value,
        isTransfer: transaction.destination !== null,
    }));
}
