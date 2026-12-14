'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';

import { ChartContainer } from '@/components/shared/chart-container';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useTransactionFormatting } from '@/features/transactions/useTransactionFormatting';
import type { TransactionOverview } from '@/lib/api/client';

// Recharts loads separately; the figure already reserves the chart's space.
const DashboardMonthlyAreas = dynamic(() => import('./DashboardMonthlyAreas').then((module) => module.DashboardMonthlyAreas), { ssr: false });

interface DashboardMonthlyChartProps {
    month: string;
    onMonthChange: (month: string) => void;
    overview?: TransactionOverview;
    loading: boolean;
    failed: boolean;
}

export function DashboardMonthlyChart({ month, onMonthChange, overview, loading, failed }: DashboardMonthlyChartProps) {
    const t = useTranslations('ApiFinance.dashboard');
    const { money } = useTransactionFormatting();
    const daily = overview?.daily ?? [];
    const hasData = daily.some((day) => day.income > 0 || day.expense > 0);

    return (
        <Card className="flex min-h-[310px] min-w-0 flex-col rounded-lg p-4 shadow-none" aria-busy={loading}>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0 text-lg font-semibold">{t('monthlyTrend')}</h2>
                <Input type="month" aria-label={t('month')} value={month} min="0001-02" max="9999-12"
                    className="h-9 w-auto max-w-full text-sm" onChange={(event) => onMonthChange(event.target.value)} />
            </div>
            <div className="mt-3 mb-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {(['income', 'expense'] as const).map((key) => (
                    <span key={key} className="inline-flex items-center gap-2">
                        <span className="size-3.5 rounded-full" style={{ background: `var(--${key})` }} />
                        {t(key === 'income' ? 'incoming' : 'expenses')}
                        <span className="tabular-nums">{overview ? money(overview.totals[key]) : '—'}</span>
                    </span>
                ))}
            </div>
            {!loading && !failed && hasData ? (
                <ChartContainer description={t('monthlyDescription')} className="relative min-h-[210px] flex-1">
                    <DashboardMonthlyAreas daily={daily} />
                </ChartContainer>
            ) : (
                <p role="status" className="m-0 flex min-h-[210px] flex-1 items-center justify-center text-center text-sm text-muted-foreground">
                    {t(loading ? 'loading' : failed ? 'requestFailed' : 'empty')}
                </p>
            )}
        </Card>
    );
}
