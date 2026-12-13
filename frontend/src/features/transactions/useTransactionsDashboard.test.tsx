import type { ReactNode } from 'react';

import { act, renderHook, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/client';
import type { TransactionOverview } from '@/lib/api/client';
import { apiTransactionType, apiWallet } from '@/test/api-fixtures';

import { useTransactionsDashboard } from './useTransactionsDashboard';
import messages from '../../../messages/en/apiFinance.json';

function Wrapper({ children }: { children: ReactNode }) {
    return <NextIntlClientProvider locale="en" messages={messages} timeZone="Europe/Rome">{children}</NextIntlClientProvider>;
}

async function renderDashboard() {
    const view = renderHook(() => useTransactionsDashboard(), { wrapper: Wrapper });
    // The search debounce replaces the page once; wait for every first request before counting.
    await waitFor(() => {
        expect(view.result.current.metadataLoading).toBe(false);
        expect(view.result.current.loading).toBe(false);
    });
    return view;
}

describe('useTransactionsDashboard', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
        vi.spyOn(apiClient, 'wallets').mockResolvedValue([apiWallet()]);
        vi.spyOn(apiClient, 'transactionTypes').mockResolvedValue([apiTransactionType()]);
        vi.spyOn(apiClient, 'transactions').mockResolvedValue({ items: [], totalCount: 0, page: 1, pageSize: 10 });
        vi.spyOn(apiClient, 'transactionOverview').mockResolvedValue({} as TransactionOverview);
    });

    it('reloads movements and balances, not categories, after a save', async () => {
        const { result } = await renderDashboard();

        act(() => result.current.reloadHandler());
        await waitFor(() => expect(result.current.metadataLoading).toBe(false));

        expect(apiClient.wallets).toHaveBeenCalledTimes(2);
        expect(apiClient.transactions).toHaveBeenCalledTimes(2);
        expect(apiClient.transactionOverview).toHaveBeenCalledTimes(2);
        expect(apiClient.transactionTypes).toHaveBeenCalledTimes(1);
    });

    it('reloads only categories after creating one', async () => {
        const { result } = await renderDashboard();

        act(() => result.current.categoryCreatedHandler());
        await waitFor(() => expect(result.current.metadataLoading).toBe(false));

        expect(apiClient.transactionTypes).toHaveBeenCalledTimes(2);
        expect(apiClient.wallets).toHaveBeenCalledTimes(1);
    });

    it('keeps the previous wallets when a reload fails', async () => {
        const { result } = await renderDashboard();
        vi.mocked(apiClient.wallets).mockRejectedValueOnce(new Error('offline'));

        act(() => result.current.reloadHandler());
        await waitFor(() => expect(result.current.metadataError).not.toBe(''));

        expect(result.current.wallets).toHaveLength(1);
    });
});
