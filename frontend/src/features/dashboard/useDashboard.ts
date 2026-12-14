'use client';

import { useEffect, useState } from 'react';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';

import { apiClient } from '@/lib/api/client';
import type { ApiTransaction, ApiTransactionType, ApiWallet, TransactionOverview } from '@/lib/api/client';
import { failedFeatureState, featureData, type FeatureState } from '@/types/feature-state';

interface PeriodData {
    overview: TransactionOverview;
    rows: ApiTransaction[];
}

export function useDashboard() {
    const t = useTranslations('ApiFinance');
    const [month, setMonth] = useState(() => dayjs().format('YYYY-MM'));
    const [revision, setRevision] = useState(0);
    const [typesRevision, setTypesRevision] = useState(0);
    const [period, setPeriod] = useState<FeatureState<PeriodData>>({ status: 'loading' });
    const [wallets, setWallets] = useState<FeatureState<ApiWallet[]>>({ status: 'loading' });
    const [types, setTypes] = useState<FeatureState<ApiTransactionType[]>>({ status: 'loading' });
    const from = dayjs(`${month}-01`).startOf('month').format('YYYY-MM-DD');
    const to = dayjs(`${month}-01`).endOf('month').format('YYYY-MM-DD');

    useEffect(() => {
        const controller = new AbortController();
        void Promise.all([
            apiClient.transactionOverview({ from, to }, controller.signal),
            apiClient.transactions({ from, to, pageSize: 6, sortBy: 'Date', direction: 'Descending' }, controller.signal),
        ]).then(([overview, recent]) => {
            if (!controller.signal.aborted) setPeriod({ status: 'ready', data: { overview, rows: recent.items } });
        }).catch((cause: unknown) => {
            if (!controller.signal.aborted) setPeriod(failedFeatureState(cause));
        });
        return () => controller.abort();
    }, [from, to, revision]);

    useEffect(() => {
        const controller = new AbortController();
        void apiClient.wallets(controller.signal).then((data) => {
            if (!controller.signal.aborted) setWallets({ status: 'ready', data });
        }).catch((cause: unknown) => {
            if (!controller.signal.aborted) setWallets(failedFeatureState(cause));
        });
        return () => controller.abort();
    }, [revision]);

    useEffect(() => {
        const controller = new AbortController();
        void apiClient.transactionTypes(controller.signal).then((data) => {
            if (!controller.signal.aborted) setTypes({ status: 'ready', data });
        }).catch((cause: unknown) => {
            if (!controller.signal.aborted) setTypes(failedFeatureState(cause));
        });
        return () => controller.abort();
    }, [typesRevision]);

    function errorMessage(state: FeatureState<unknown>, fallback: 'requestFailed' | 'dashboard.requestFailed') {
        if (state.status !== 'error') return '';
        return t(state.authenticationRequired ? 'signInAgain' : fallback);
    }

    /** Reloads categories only: creating one does not change movements or balances. */
    function categoryCreatedHandler() {
        setTypes((current) => ({ status: 'loading', data: featureData(current) }));
        setTypesRevision((value) => value + 1);
    }

    function monthChangeHandler(value: string) {
        if (!/^\d{4}-\d{2}$/.test(value) || dayjs(`${value}-01`).format('YYYY-MM') !== value || value === month) return;
        setPeriod({ status: 'loading' });
        setMonth(value);
    }

    /** Reloads movements and balances after a write; categories cannot have changed. */
    function reloadHandler() {
        setPeriod({ status: 'loading' });
        setWallets({ status: 'loading' });
        setRevision((value) => value + 1);
    }

    function retryHandler() {
        reloadHandler();
        setTypes({ status: 'loading' });
        setTypesRevision((value) => value + 1);
    }

    return {
        month,
        period,
        wallets,
        types,
        periodError: errorMessage(period, 'dashboard.requestFailed'),
        metadataError: errorMessage(wallets, 'requestFailed') || errorMessage(types, 'requestFailed'),
        monthChangeHandler,
        reloadHandler,
        retryHandler,
        categoryCreatedHandler,
    };
}
