'use client';

import { useEffect, useState } from 'react';

import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

import { walletColor } from './wallet-model';
import type { DashboardWallet } from './wallet-model';

export function WealthPie({ distribution }: { distribution: DashboardWallet[] }) {
    const [isAnimationActive, setIsAnimationActive] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        function updateAnimationPreference() {
            setIsAnimationActive(!mediaQuery.matches);
        }
        mediaQuery.addEventListener('change', updateAnimationPreference);
        return () => mediaQuery.removeEventListener('change', updateAnimationPreference);
    }, []);

    return (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false}>
                <Pie
                    data={distribution}
                    dataKey="currentValue"
                    nameKey="name"
                    innerRadius="70%"
                    outerRadius="98%"
                    stroke="none"
                    isAnimationActive={isAnimationActive}
                    animationBegin={0}
                    animationDuration={700}
                    animationEasing="ease-out"
                >
                    {distribution.map((wallet) => (
                        <Cell key={wallet.id} fill={walletColor(wallet)} />
                    ))}
                </Pie>
            </PieChart>
        </ResponsiveContainer>
    );
}
