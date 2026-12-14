'use client';

import { Area, AreaChart, Bar, BarChart, ResponsiveContainer } from 'recharts';

interface SparklineProps {
    data: object[];
    dataKey: string;
    color: string;
    kind?: 'area' | 'bar';
    strokeWidth?: number;
}

/** Decorative miniature. Import it with next/dynamic so Recharts stays out of the page bundle. */
export function Sparkline({ data, dataKey, color, kind = 'area', strokeWidth }: SparklineProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            {kind === 'area' ? (
                <AreaChart data={data}>
                    <Area dataKey={dataKey} type="monotone" stroke={color} fill={color} fillOpacity={0.12}
                        strokeWidth={strokeWidth} isAnimationActive={false} />
                </AreaChart>
            ) : (
                <BarChart data={data}>
                    <Bar dataKey={dataKey} fill={color} radius={[1, 1, 0, 0]} isAnimationActive={false} />
                </BarChart>
            )}
        </ResponsiveContainer>
    );
}
