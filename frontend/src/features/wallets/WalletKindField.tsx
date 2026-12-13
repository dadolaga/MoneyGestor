'use client';

import { useTranslations } from 'next-intl';
import { useFormState } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';

import { Check } from '@/components/ui/icons';

import type { WalletFormValues } from './wallet-form';
import { walletIcons, walletKinds } from './wallet-model';
import type { WalletKind } from './wallet-model';

interface WalletKindFieldProps {
    form: UseFormReturn<WalletFormValues>;
    id: string;
    isEditing: boolean;
    lockedKind?: WalletKind;
}

export function WalletKindField({ form, id, isEditing, lockedKind }: WalletKindFieldProps) {
    const t = useTranslations('CreateWallet');
    const { control, register, clearErrors } = form;
    const { errors } = useFormState({ control, name: 'kind' });
    const kindErrorId = errors.kind === undefined ? undefined : `${id}-kind-error`;

    return (
        <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="sr-only">{t('kind')}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {walletKinds.map((walletKind) => {
                    const Icon = walletIcons[walletKind];
                    return (
                        <label key={walletKind} className="relative cursor-pointer">
                            <input
                                className="peer sr-only"
                                type="radio"
                                value={walletKind}
                                disabled={!!isEditing && walletKind !== lockedKind}
                                aria-describedby={kindErrorId}
                                {...register('kind', {
                                    required: t('validation.required'),
                                    onChange: () => clearErrors(),
                                })}
                            />
                            <span className="flex h-full min-h-28 flex-col items-center justify-center gap-2 rounded-lg border border-solid border-border bg-secondary/20 px-2 py-3 text-center transition-colors peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                                <Icon aria-hidden="true" className="size-6" />
                                <span className="text-sm font-medium">
                                    {t(`kinds.${walletKind}`)}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    {t(`kindHints.${walletKind}`)}
                                </span>
                            </span>
                            <Check
                                aria-hidden="true"
                                className="absolute top-2 right-2 hidden size-3 text-primary peer-checked:inline-flex"
                            />
                        </label>
                    );
                })}
            </div>
            {!!errors.kind && (
                <p
                    id={kindErrorId}
                    role="alert"
                    className="mt-2 mb-0 text-sm text-destructive"
                >
                    {errors.kind.message}
                </p>
            )}
            {!!isEditing && lockedKind === undefined && (
                <p className="mt-2 mb-0 text-sm text-muted-foreground">{t('typeUnavailable')}</p>
            )}
            {!!isEditing && (
                <p className="mt-2 mb-0 text-sm text-muted-foreground">
                    {t('typeLocked')}
                </p>
            )}
        </fieldset>
    );
}
