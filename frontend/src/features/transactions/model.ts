export interface TransactionViewModel {
    id: number;
    description: string | null;
    date: string;
    walletName: string;
    value: number;
    isTransfer: boolean;
}
