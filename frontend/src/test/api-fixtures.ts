import type { ApiTransaction, ApiTransactionType, ApiWallet } from '@/lib/api/client';

export function apiWallet(overrides: Partial<ApiWallet> = {}): ApiWallet {
    return {
        id: 1,
        name: 'Main',
        initialValue: 1000,
        currentValue: 1250,
        favorite: false,
        color: { id: 1, name: null, value: 0x123abc },
        ...overrides,
    };
}

export function apiTransactionType(overrides: Partial<ApiTransactionType> = {}): ApiTransactionType {
    return {
        id: 10,
        name: 'Groceries',
        isGlobal: true,
        parentId: null,
        icon: 'tag',
        color: '#10b981',
        description: null,
        keywords: null,
        useInReports: true,
        systemKind: null,
        ...overrides,
    };
}

export function apiTransaction(overrides: Partial<ApiTransaction> = {}): ApiTransaction {
    return {
        id: 7,
        description: 'Lunch',
        longDescription: null,
        date: '2026-03-15',
        value: -20,
        type: apiTransactionType(),
        wallet: apiWallet(),
        destination: null,
        ...overrides,
    };
}
