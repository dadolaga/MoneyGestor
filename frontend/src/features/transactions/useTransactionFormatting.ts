'use client';

import dayjs from 'dayjs';

import { useCalendarDateFormatting } from '@/hooks/useCalendarDateFormatting';
import { useMoneyFormatter } from '@/hooks/useMoneyFormatter';

export function useTransactionFormatting() {
    const money = useMoneyFormatter();
    const { formatDate, formatShortDate } = useCalendarDateFormatting();
    const date = (value: string) => formatDate(dayjs(value).toDate());
    const shortDate = (value: string) => formatShortDate(dayjs(value).toDate());

    return { money, date, shortDate };
}
