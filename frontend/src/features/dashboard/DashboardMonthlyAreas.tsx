'use client';

import { useId } from 'react';

import { useFormatter, useTranslations } from 'next-intl';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useTransactionFormatting } from '@/features/transactions/useTransactionFormatting';
import type { TransactionOverview } from '@/lib/api/client';

export function DashboardMonthlyAreas({ daily }: { daily: TransactionOverview['daily'] }) {
    const t = useTranslations('ApiFinance.dashboard');
    const format = useFormatter();
    const { money, date, shortDate } = useTransactionFormatting();
    const id = useId();

    return (
        <ResponsiveContainer width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
            <AreaChart data={daily} accessibilityLayer margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <defs>
                    {(['income', 'expense'] as const).map((key) => (
                        <linearGradient id={`${id}-${key}`} key={key} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={`var(--${key})`} stopOpacity={0.3} />
                            <stop offset="100%" stopColor={`var(--${key})`} stopOpacity={0.02} />
                        </linearGradient>
                    ))}
                </defs>
                <CartesianGrid stroke="var(--border)" strokeOpacity={0.5} />
                <XAxis dataKey="date" tickFormatter={shortDate}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} minTickGap={35}
                    axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                <YAxis tickFormatter={(value: number) => format.number(value, { notation: 'compact' })}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip labelFormatter={(value: string) => date(value)}
                    formatter={(value: number, name: string) => [money(value), t(name === 'income' ? 'incoming' : 'expenses')]}
                    contentStyle={{ background: 'var(--popover)', borderColor: 'var(--border)', borderRadius: 8, color: 'var(--foreground)' }} />
                {(['income', 'expense'] as const).map((key) => (
                    <Area key={key} type="monotone" dataKey={key} stroke={`var(--${key})`} fill={`url(#${id}-${key})`}
                        strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
                ))}
            </AreaChart>
        </ResponsiveContainer>
    );
}
