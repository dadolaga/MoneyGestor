'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { useTransactionFormatting } from './useTransactionFormatting';

interface TransactionCategoriesPieProps {
    distribution: { id: number; name: string; value: number; color: string }[];
}

export function TransactionCategoriesPie({ distribution }: TransactionCategoriesPieProps) {
    const { money } = useTransactionFormatting();

    return (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                    data={distribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="66%"
                    outerRadius="100%"
                    paddingAngle={0}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                    isAnimationActive={false}
                >
                    {distribution.map((category) => (
                        <Cell key={category.id} fill={category.color} />
                    ))}
                </Pie>
                <Tooltip
                    formatter={(value: number) => money(value)}
                    contentStyle={{
                        background: 'var(--popover)',
                        borderColor: 'var(--border)',
                        borderRadius: 8,
                        color: 'var(--foreground)',
                    }}
                />
            </PieChart>
        </ResponsiveContainer>
    );
}
