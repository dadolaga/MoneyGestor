import { toTransactionViewModels } from '@/features/transactions/adapter';
import { toWalletPreviewModels } from '@/features/wallets/wallet-adapter';
import type { WalletPreviewModel } from '@/features/wallets/wallet-model';
import type { ApiTransaction, ApiTransactionType, ApiWallet } from '@/lib/api/client';
import type { FeatureState, FeatureStatus } from '@/types/feature-state';

interface FeatureStateFixtures<T> {
    idle: FeatureState<T>;
    loading: FeatureState<T>;
    ready: FeatureState<T>;
    empty: FeatureState<T>;
    error: FeatureState<T>;
}

function createStateFixtures<T>(data: T): FeatureStateFixtures<T> {
    return {
        idle: { status: 'idle' },
        loading: { status: 'loading' },
        ready: { status: 'ready', data },
        empty: { status: 'empty' },
        error: { status: 'error', authenticationRequired: false },
    };
}

const walletDtos: ApiWallet[] = [
    {
        id: 11,
        name: 'Main account',
        initialValue: 1800,
        currentValue: 5230.45,
        favorite: true,
        color: { id: 1, name: null, value: 0xe3494f },
    },
    {
        id: 12,
        name: 'Main card',
        initialValue: 600,
        currentValue: 1250.3,
        favorite: false,
        color: { id: 2, name: null, value: 0x3182ce },
    },
    {
        id: 13,
        name: 'Savings account',
        initialValue: 5000,
        currentValue: 10200,
        favorite: false,
        color: { id: 3, name: null, value: 0x35a36f },
    },
];

function transactionType(id: number, name: string, systemKind: ApiTransactionType['systemKind'] = null): ApiTransactionType {
    return {
        id, name, systemKind, isGlobal: true, parentId: null, icon: 'tag', color: 'grey',
        description: null, keywords: null, useInReports: true,
    };
}

const transactionDtos: ApiTransaction[] = [
    {
        id: 101,
        description: 'September salary',
        longDescription: null,
        date: '2026-09-01',
        type: transactionType(3, 'Salary'),
        wallet: walletDtos[0],
        destination: null,
        value: 2950,
    },
    {
        id: 102,
        description: 'Weekly groceries',
        longDescription: null,
        date: '2026-09-06',
        type: transactionType(5, 'Everyday'),
        wallet: walletDtos[0],
        destination: null,
        value: -86.42,
    },
    {
        id: 103,
        description: 'Travel budget',
        longDescription: null,
        date: '2026-09-08',
        type: transactionType(1, 'Transfer', 'Transfer'),
        wallet: walletDtos[0],
        destination: walletDtos[1],
        value: -250,
    },
    {
        id: 104,
        description: 'Spotify Premium',
        longDescription: null,
        date: '2026-09-10',
        type: transactionType(6, 'Entertainment'),
        wallet: walletDtos[1],
        destination: null,
        value: -9.99,
    },
    {
        id: 105,
        description: 'Freelance website',
        longDescription: null,
        date: '2026-09-11',
        type: transactionType(4, 'Freelance'),
        wallet: walletDtos[0],
        destination: null,
        value: 350,
    },
    {
        id: 106,
        description: 'Electricity bill',
        longDescription: null,
        date: '2026-09-12',
        type: transactionType(7, 'Utilities'),
        wallet: walletDtos[0],
        destination: null,
        value: -120.3,
    },
    {
        id: 107,
        description: 'Dinner at La Piazzetta',
        longDescription: null,
        date: '2026-09-13',
        type: transactionType(8, 'Restaurants'),
        wallet: walletDtos[1],
        destination: null,
        value: -65,
    },
    {
        id: 108,
        description: 'Insurance refund',
        longDescription: null,
        date: '2026-09-14',
        type: transactionType(9, 'Other income'),
        wallet: walletDtos[0],
        destination: null,
        value: 120,
    },
    {
        id: 109,
        description: 'Monthly rent',
        longDescription: null,
        date: '2026-09-15',
        type: transactionType(10, 'Home'),
        wallet: walletDtos[0],
        destination: null,
        value: -650,
    },
    {
        id: 110,
        description: 'Train ticket',
        longDescription: null,
        date: '2026-09-16',
        type: transactionType(11, 'Travel'),
        wallet: walletDtos[1],
        destination: null,
        value: -59.9,
    },
    {
        id: 111,
        description: 'Gym membership',
        longDescription: null,
        date: '2026-09-17',
        type: transactionType(12, 'Health and sport'),
        wallet: walletDtos[1],
        destination: null,
        value: -49.9,
    },
    {
        id: 112,
        description: 'Savings transfer',
        longDescription: null,
        date: '2026-09-18',
        type: transactionType(1, 'Transfer', 'Transfer'),
        wallet: walletDtos[0],
        destination: walletDtos[2],
        value: -500,
    },
];

export const demoWallets: WalletPreviewModel[] = toWalletPreviewModels(walletDtos);

demoWallets.push(
    {
        id: 14,
        name: 'Cash',
        currentValue: 320,
        isFavorite: false,
        color: '#2fbf71',
    },
    {
        id: 15,
        name: 'Investments',
        currentValue: 5770.2,
        isFavorite: false,
        color: '#f2b935',
    },
);

export const walletStateFixtures = createStateFixtures(demoWallets);
export const transactionStateFixtures = createStateFixtures(toTransactionViewModels(transactionDtos));

export function fixtureForStatus<T>(fixtures: FeatureStateFixtures<T>, status: FeatureStatus): FeatureState<T> {
    return fixtures[status];
}
