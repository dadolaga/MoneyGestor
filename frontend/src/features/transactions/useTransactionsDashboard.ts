'use client';

import { useEffect, useState } from 'react';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';

import { ApiProblemError, apiClient } from '@/lib/api/client';
import type { ApiTransaction, ApiTransactionType, ApiWallet, TransactionOverview, TransactionQuery } from '@/lib/api/client';
import { failedFeatureState, featureData, type FeatureState } from '@/types/feature-state';

export function useTransactionsDashboard() {
    const t = useTranslations('ApiFinance');
    const [filters, setFilters] = useState<TransactionQuery>(() => ({
        from: dayjs().startOf('month').format('YYYY-MM-DD'),
        to: dayjs().endOf('month').format('YYYY-MM-DD'),
    }));
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [sort, setSort] = useState<Pick<TransactionQuery, 'sortBy' | 'direction'>>({
        sortBy: 'Date',
        direction: 'Descending',
    });
    const [rows, setRows] = useState<ApiTransaction[]>([]);
    const [overview, setOverview] = useState<TransactionOverview>();
    const [wallets, setWallets] = useState<FeatureState<ApiWallet[]>>({ status: 'loading' });
    const [types, setTypes] = useState<FeatureState<ApiTransactionType[]>>({ status: 'loading' });
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [error, setError] = useState('');
    const [summaryError, setSummaryError] = useState('');
    const [revision, setRevision] = useState(0);
    const [typesRevision, setTypesRevision] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters((current) =>
                current.search === (search.trim() || undefined)
                    ? current
                    : { ...current, search: search.trim() || undefined },
            );
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const controller = new AbortController();
        void apiClient.wallets(controller.signal).then((data) => {
            if (!controller.signal.aborted) setWallets({ status: 'ready', data });
        }).catch((cause: unknown) => {
            if (!controller.signal.aborted) setWallets((current) => failedFeatureState(cause, featureData(current)));
        });
        return () => controller.abort();
    }, [revision]);

    useEffect(() => {
        const controller = new AbortController();
        void apiClient.transactionTypes(controller.signal).then((data) => {
            if (!controller.signal.aborted) setTypes({ status: 'ready', data });
        }).catch((cause: unknown) => {
            if (!controller.signal.aborted) setTypes((current) => failedFeatureState(cause, featureData(current)));
        });
        return () => controller.abort();
    }, [typesRevision]);

    useEffect(() => {
        const controller = new AbortController();
        void (async () => {
            setLoading(true);
            setError('');
            try {
                const result = await apiClient.transactions({ ...filters, ...sort, page, pageSize }, controller.signal);
                if (controller.signal.aborted) return;
                const lastPage = Math.max(1, Math.ceil(result.totalCount / pageSize));
                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }
                setRows(result.items);
                setTotal(result.totalCount);
            } catch (cause) {
                if (!controller.signal.aborted)
                    setError(
                        cause instanceof ApiProblemError && cause.code === 'authentication_required'
                            ? t('signInAgain')
                            : t('requestFailed'),
                    );
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        })();
        return () => controller.abort();
    }, [page, pageSize, filters, revision, sort, t]);

    useEffect(() => {
        const controller = new AbortController();
        void (async () => {
            setSummaryLoading(true);
            setSummaryError('');
            try {
                const nextOverview = await apiClient.transactionOverview(filters, controller.signal);
                if (controller.signal.aborted) return;
                setOverview(nextOverview);
            } catch (cause) {
                if (!controller.signal.aborted)
                    setSummaryError(
                        cause instanceof ApiProblemError && cause.code === 'authentication_required'
                            ? t('signInAgain')
                            : t('requestFailed'),
                    );
            } finally {
                if (!controller.signal.aborted) setSummaryLoading(false);
            }
        })();
        return () => controller.abort();
    }, [filters, revision, t]);

    function filterHandler(update: Partial<TransactionQuery>) {
        setFilters((current) => ({ ...current, ...update }));
        setPage(1);
    }

    /** Reloads categories only: creating one does not change movements or balances. */
    function categoryCreatedHandler() {
        setTypes((current) => ({ status: 'loading', data: featureData(current) }));
        setTypesRevision((current) => current + 1);
    }

    /** Reloads movements and balances after a write; categories cannot have changed. */
    function reloadHandler() {
        setWallets((current) => ({ status: 'loading', data: featureData(current) }));
        setRevision((current) => current + 1);
    }

    function retryHandler() {
        reloadHandler();
        categoryCreatedHandler();
    }

    function resetHandler() {
        setSearch('');
        setFilters({
            from: dayjs().startOf('month').format('YYYY-MM-DD'),
            to: dayjs().endOf('month').format('YYYY-MM-DD'),
        });
        setPage(1);
    }

    const failedMetadata = [wallets, types].find((state) => state.status === 'error');
    const metadataError = failedMetadata === undefined ? ''
        : t(failedMetadata.authenticationRequired ? 'signInAgain' : 'requestFailed');

    return {
        filters,
        search,
        setSearch,
        filterHandler,
        resetHandler,
        rows,
        overview,
        wallets: featureData(wallets) ?? [],
        types: featureData(types) ?? [],
        categoryCreatedHandler,
        page,
        setPage,
        pageSize,
        setPageSize,
        sort,
        setSort,
        total,
        loading,
        summaryLoading,
        error,
        summaryError,
        metadataError,
        metadataLoading: wallets.status === 'loading' || types.status === 'loading',
        reloadHandler,
        retryHandler,
    };
}
