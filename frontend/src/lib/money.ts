const regionByLocale: Record<string, string> = {
    en: 'en-GB',
    it: 'it-IT',
};

/** Plain text for an amount field, readable again by parseLocalizedAmount. */
export function formatAmountInput(value: number, locale: string) {
    return new Intl.NumberFormat(regionByLocale[locale] ?? locale, {
        useGrouping: false,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

/**
 * Accepts either a dot or a comma as the decimal separator. When both are
 * present, uses the active locale to interpret decimal and grouping separators.
 * A lone locale grouping separator followed by exact groups of three digits
 * means thousands: "1.500" is 1500 in Italian, while "12.50" stays 12.5.
 * Domain rules such as allowed ranges and precision deliberately belong to
 * the API; this only makes the browser input usable in the active language.
 */
export function parseLocalizedAmount(value: string, locale: string): number | undefined {
    const parts = new Intl.NumberFormat(regionByLocale[locale] ?? locale).formatToParts(12345.6);
    const localeDecimal = parts.find((part) => part.type === 'decimal')?.value ?? '.';
    const localeGroup = localeDecimal === ',' ? '.' : ',';
    const compact = value.replace(/[^0-9+\-.,]/g, '');
    const hasDot = compact.includes('.');
    const hasComma = compact.includes(',');
    const hasOnlyThousands = new RegExp(`^[+-]?[1-9]\\d{0,2}(?:\\${localeGroup}\\d{3})+$`).test(compact);
    const decimal = hasOnlyThousands || (hasDot && hasComma) ? localeDecimal : hasComma ? ',' : '.';
    const group = decimal === '.' ? ',' : '.';
    const normalized = compact.replaceAll(group, '').replace(decimal, '.');

    if (!normalized || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return undefined;

    const amount = Number(normalized);
    return Number.isFinite(amount) ? amount : undefined;
}
