'use client';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useWatch } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';

import { InputField } from '@/components/shared/form-controls';
import { FormField } from '@/components/shared/form-field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { useWalletFieldRules } from './useWalletFieldRules';
import { isCardKind, needsLinkedAccount, walletColors } from './wallet-form';
import type { EditedWallet, WalletFormValues } from './wallet-form';
import { hasOwnBalance } from './wallet-model';
import type { CardNetwork, WalletAccount } from './wallet-model';

const networks: CardNetwork[] = ['visa', 'mastercard', 'amex', 'other'];

interface WalletDetailsFieldsProps {
    form: UseFormReturn<WalletFormValues>;
    id: string;
    accounts: WalletAccount[];
    wallet?: EditedWallet;
}

export function WalletDetailsFields({ form, id, accounts, wallet }: WalletDetailsFieldsProps) {
    const t = useTranslations('CreateWallet');
    const { control, register } = form;
    const { requiredText, amountRules, dayRules } = useWalletFieldRules();
    const kind = useWatch({ control, name: 'kind' });
    const isEditing = wallet !== undefined;
    const isCard = isCardKind(kind);
    const isCredit = kind === 'credit';
    const needsAccount = needsLinkedAccount(kind);
    const hasBalance = kind !== '' && hasOwnBalance(kind);
    const currencyDescription = kind === 'debit' ? t('inheritedCurrency') : undefined;
    const initialBalanceDescription = isEditing ? t('initialBalanceLocked') : undefined;
    const accountDescription = accounts.length === 0 ? t('noAccounts') : undefined;
    const namePlaceholder = kind === '' ? t('namePlaceholder') : t(`namePlaceholders.${kind}`);
    const colorOptions = [...walletColors];
    if (wallet?.color !== undefined && !walletColors.some((color) => color.value === wallet.color)) {
        colorOptions.push({ value: wallet.color, className: '', name: 'current' });
    }
    const expiryMin =
        wallet?.expiry !== undefined && wallet.expiry < dayjs().format('YYYY-MM')
            ? wallet.expiry
            : dayjs().format('YYYY-MM');

    const requiredLabel = (label: string) => (
        <>
            {label}
            <span aria-hidden="true" className="ml-1 text-primary">
                *
            </span>
        </>
    );

    return (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <InputField
                id={`${id}-name`}
                control={control}
                name="name"
                label={requiredLabel(t('fields.name'))}
                placeholder={namePlaceholder}
                maxLength={100}
                autoComplete="off"
                aria-required
                rules={requiredText}
            />
            {kind !== '' && kind !== 'cash' && (
                <InputField
                    id={`${id}-institution`}
                    control={control}
                    name="institution"
                    label={requiredLabel(t('fields.institution'))}
                    placeholder={t('institutionPlaceholder')}
                    maxLength={100}
                    autoComplete="organization"
                    aria-required
                    rules={requiredText}
                />
            )}
            <FormField
                id={`${id}-currency`}
                label={t('fields.currency')}
                description={currencyDescription}
            >
                <Input id={`${id}-currency`} readOnly value="EUR (€)" />
            </FormField>
            <fieldset className="m-0 grid min-w-0 gap-2 border-0 p-0">
                <legend className="mb-2 p-0 text-sm font-medium">{t('fields.color')}</legend>
                <div className="flex min-h-10 flex-wrap items-center gap-3">
                    {colorOptions.map((color) => {
                        const customColorStyle =
                            color.className === '' ? { backgroundColor: color.value } : undefined;
                        return (
                            <label key={color.value} className="cursor-pointer">
                                <input
                                    type="radio"
                                    value={color.value}
                                    aria-label={t(`colors.${color.name}`)}
                                    className="peer sr-only"
                                    {...register('color')}
                                />
                                <span
                                    style={customColorStyle}
                                    className={cn(
                                        'block size-6 rounded-full ring-offset-2 ring-offset-popover peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-ring',
                                        color.className,
                                    )}
                                />
                            </label>
                        );
                    })}
                </div>
            </fieldset>
            {!!hasBalance && (
                <InputField
                    id={`${id}-balance`}
                    control={control}
                    name="initialBalance"
                    readOnly={isEditing}
                    label={requiredLabel(t('fields.initialBalance'))}
                    description={initialBalanceDescription}
                    inputMode="decimal"
                    startAdornment="€"
                    placeholder={t('amountPlaceholder')}
                    aria-required
                    rules={amountRules()}
                />
            )}
            {(kind === 'bank' || kind === 'prepaid') && (
                <InputField
                    id={`${id}-iban`}
                    control={control}
                    name="iban"
                    label={t('fields.iban')}
                    placeholder="IT60 X054 2811 1010 0000 0123 456"
                    maxLength={42}
                    autoComplete="off"
                    rules={{
                        validate: (value) =>
                            !value ||
                            /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(
                                String(value).replace(/\s/g, '').toUpperCase(),
                            ) ||
                            t('validation.iban'),
                    }}
                />
            )}
            {!!isCard && (
                <>
                    <InputField
                        id={`${id}-last-four`}
                        control={control}
                        name="lastFour"
                        label={t('fields.lastFour')}
                        placeholder="1234"
                        inputMode="numeric"
                        maxLength={4}
                        autoComplete="off"
                        rules={{ pattern: { value: /^\d{4}$/, message: t('validation.lastFour') } }}
                    />
                    <InputField
                        id={`${id}-network`}
                        control={control}
                        name="network"
                        kind="select"
                        label={t('fields.network')}
                        options={networks.map((network) => ({
                            value: network,
                            label: t(`cardNetworks.${network}`),
                        }))}
                    />
                    <InputField
                        id={`${id}-expiry`}
                        control={control}
                        name="expiry"
                        label={t('fields.expiry')}
                        type="month"
                        min={expiryMin}
                        rules={{
                            validate: (value) =>
                                !value ||
                                value === wallet?.expiry ||
                                (/^\d{4}-(0[1-9]|1[0-2])$/.test(String(value)) &&
                                    String(value) >= dayjs().format('YYYY-MM')) ||
                                t('validation.expiry'),
                        }}
                    />
                </>
            )}
            {!!needsAccount && (
                <div className="sm:col-span-2">
                    <InputField
                        id={`${id}-account`}
                        control={control}
                        name="linkedAccountId"
                        kind="select"
                        searchable
                        label={requiredLabel(t('fields.linkedAccount'))}
                        description={accountDescription}
                        placeholder={t('accountPlaceholder')}
                        aria-required
                        options={accounts.map((account) => ({
                            value: String(account.id),
                            label: account.name,
                        }))}
                        rules={{
                            required: t('validation.required'),
                            validate: (value) =>
                                accounts.some((account) => String(account.id) === value) ||
                                t('validation.account'),
                        }}
                    />
                </div>
            )}
            {!!isCredit && (
                <>
                    <InputField
                        id={`${id}-credit-limit`}
                        control={control}
                        name="creditLimit"
                        label={requiredLabel(t('fields.creditLimit'))}
                        inputMode="decimal"
                        startAdornment="€"
                        placeholder={t('amountPlaceholder')}
                        aria-required
                        rules={amountRules(true)}
                    />
                    <InputField
                        id={`${id}-spending`}
                        control={control}
                        name="currentSpending"
                        label={requiredLabel(t('fields.currentSpending'))}
                        inputMode="decimal"
                        startAdornment="€"
                        placeholder={t('amountPlaceholder')}
                        aria-required
                        rules={amountRules(true)}
                    />
                    <InputField
                        id={`${id}-statement-day`}
                        control={control}
                        name="statementDay"
                        label={requiredLabel(t('fields.statementDay'))}
                        inputMode="numeric"
                        maxLength={2}
                        placeholder="28"
                        aria-required
                        rules={dayRules}
                    />
                    <InputField
                        id={`${id}-payment-day`}
                        control={control}
                        name="paymentDay"
                        label={requiredLabel(t('fields.paymentDay'))}
                        inputMode="numeric"
                        maxLength={2}
                        placeholder="15"
                        aria-required
                        rules={dayRules}
                    />
                </>
            )}
        </div>
    );
}
