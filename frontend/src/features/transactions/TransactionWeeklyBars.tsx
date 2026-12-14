'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { TransactionOverview } from '@/lib/api/client';

import { useTransactionFormatting } from './useTransactionFormatting';

export function TransactionWeeklyBars({ weekly }: { weekly: TransactionOverview['weekly'] }) {
    const t = useTranslations('Movements');
    const format = useFormatter();
    const { money, shortDate } = useTransactionFormatting();
    const weeks = weekly.map((week) => ({
        name: `${shortDate(week.from)} – ${shortDate(week.to)}`, income: week.income, expense: week.expense,
    }));

    return (
        <ResponsiveContainer width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
            <BarChart data={weeks} margin={{ top: 4, right: 2, left: -22, bottom: 0 }} barGap={5}>
                <CartesianGrid stroke="var(--border)" strokeOpacity={0.5} vertical={false} />
                <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                    axisLine={{ stroke: 'var(--border)' }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={12}
                />
                <YAxis
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value: number) => format.number(value, { notation: 'compact' })}
                />
                <Tooltip
                    formatter={(value: number, name: string) => [
                        money(value),
                        name === 'income' ? t('charts.income') : t('charts.expenses'),
                    ]}
                    contentStyle={{
                        background: 'var(--popover)',
                        borderColor: 'var(--border)',
                        borderRadius: 8,
                        color: 'var(--foreground)',
                    }}
                    cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                />
                <Bar
                    dataKey="income"
                    fill="var(--income)"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                    isAnimationActive={false}
                />
                <Bar
                    dataKey="expense"
                    fill="var(--expense)"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                    isAnimationActive={false}
                />
            </BarChart>
        </ResponsiveContainer>
    );
}
