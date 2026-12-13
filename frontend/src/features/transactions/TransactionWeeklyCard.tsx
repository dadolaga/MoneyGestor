'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';

import { ChartContainer } from '@/components/shared/chart-container';
import { Card } from '@/components/ui/card';

import type { TransactionAnalyticsProps } from './transaction-analytics';

// Recharts loads separately; the figure already reserves the chart's space.
const TransactionWeeklyBars = dynamic(() => import('./TransactionWeeklyBars').then((module) => module.TransactionWeeklyBars), { ssr: false });

export function TransactionWeeklyCard({ overview, loading, failed }: TransactionAnalyticsProps) {
    const t = useTranslations('Movements');
    const weekly = overview?.weekly ?? [];
    const emptyLabel = loading ? t('states.loading') : failed ? t('states.error') : t('charts.empty');
    const canShow = !loading && !failed;

    return (
        <Card className="flex grow flex-col rounded-lg p-3.5 shadow-none" aria-busy={loading}>
            <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
                <h2 className="m-0 text-base font-semibold">{t('charts.weekly')}</h2>
                <div className="flex gap-4 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <span className="size-3 rounded-sm bg-income" />
                        {t('charts.income')}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="size-3 rounded-sm bg-expense" />
                        {t('charts.expenses')}
                    </span>
                </div>
            </div>
            {canShow && weekly.some((week) => week.income > 0 || week.expense > 0) ? (
                <ChartContainer description={t('charts.weeklyDescription')} className="relative min-h-[140px] flex-1">
                    <TransactionWeeklyBars weekly={weekly} />
                </ChartContainer>
            ) : (
                <p
                    className="m-0 flex min-h-[140px] flex-1 items-center justify-center text-center text-sm text-muted-foreground"
                    role="status"
                >
                    {emptyLabel}
                </p>
            )}
        </Card>
    );
}
