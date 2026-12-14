'use client';

import { useFormatter, useTranslations } from 'next-intl';

import { useMoneyFormatter } from '@/hooks/useMoneyFormatter';

import type { DashboardWallet } from './wallet-model';

export function useWalletFormatting() {
    const t = useTranslations('WalletsDashboard');
    const tCreate = useTranslations('CreateWallet');
    const format = useFormatter();
    const money = useMoneyFormatter();
    const percentage = (value: number) => format.number(value, { style: 'percent', maximumFractionDigits: 0 });
    const walletBalance = (wallet: DashboardWallet) =>
        wallet.currentValue === undefined ? '—' : money(wallet.currentValue);
    const walletType = (wallet: DashboardWallet) =>
        wallet.draft === undefined ? t('details.wallet') : tCreate(`kinds.${wallet.draft.kind}`);

    return { money, percentage, walletBalance, walletType };
}
