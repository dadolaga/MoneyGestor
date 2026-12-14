'use client';

import { useId, useState } from 'react';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';

import { SwitchField } from '@/components/shared/form-controls';
import { FormField, fieldAriaProps } from '@/components/shared/form-field';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Save, Wallet } from '@/components/ui/icons';
import { ApiProblemError } from '@/lib/api/client';

import { needsLinkedAccount, walletDraftFromForm, walletFormDefaults, walletServerFields, walletServerReasons } from './wallet-form';
import type { EditedWallet, WalletFormValues } from './wallet-form';
import { hasOwnBalance } from './wallet-model';
import type { WalletAccount, WalletDraft } from './wallet-model';
import { WalletDetailsFields } from './WalletDetailsFields';
import { WalletKindField } from './WalletKindField';

interface WalletEditorDialogProps {
    accounts: WalletAccount[];
    wallet?: EditedWallet;
    pending?: boolean;
    onClose: () => void;
    onSave: (wallet: WalletDraft) => Promise<void>;
}

export function WalletEditorDialog({
    accounts,
    wallet,
    pending = false,
    onClose,
    onSave,
}: WalletEditorDialogProps) {
    const [open, setOpen] = useState(true);
    const t = useTranslations('CreateWallet');
    const locale = useLocale();
    const format = useFormatter();
    const id = useId();
    const isEditing = wallet !== undefined;
    const form = useForm<WalletFormValues>({
        shouldUnregister: true,
        defaultValues: walletFormDefaults(wallet, (value) =>
            format.number(value, { useGrouping: false, maximumFractionDigits: 2 })),
    });
    const {
        control,
        register,
        handleSubmit,
        setError,
        clearErrors,
        formState: { errors },
    } = form;
    const kind = useWatch({ control, name: 'kind' });
    const notes = useWatch({ control, name: 'notes' }) ?? '';
    const needsAccount = needsLinkedAccount(kind);
    const hasBalance = kind !== '' && hasOwnBalance(kind);
    const title = t(isEditing ? 'editTitle' : 'title');
    const description = t(isEditing ? 'editDescription' : 'description');
    const submitLabel = t(isEditing ? 'save' : 'create');
    const actionLabel = pending ? t('saving') : submitLabel;
    const SubmitIcon = isEditing ? Save : Plus;

    async function submitHandler(values: WalletFormValues) {
        clearErrors('root');
        if (values.kind === '') {
            setError('kind', { message: t('validation.required') });
            return;
        }
        const linkedAccount = needsLinkedAccount(values.kind)
            ? accounts.find((account) => String(account.id) === values.linkedAccountId)
            : undefined;
        if (needsLinkedAccount(values.kind) && linkedAccount === undefined) {
            setError('linkedAccountId', { message: t('validation.account') });
            return;
        }
        try {
            await onSave(walletDraftFromForm({ ...values, kind: values.kind }, linkedAccount, locale));
            setOpen(false);
        } catch (error: unknown) {
            if (error instanceof ApiProblemError) {
                for (const [field, reasons] of Object.entries(error.fieldErrors)) {
                    const name = walletServerFields[field.split('.').at(-1)?.toLowerCase() ?? ''];
                    const messageKey = reasons.map((reason) => walletServerReasons[reason]).find((key) => key !== undefined);
                    if (name !== undefined) {
                        setError(name, { message: t(messageKey ?? 'validation.serverField') });
                    }
                }
            }
            const message =
                error instanceof ApiProblemError && error.status === 401
                    ? 'errors.signInAgain'
                    : error instanceof ApiProblemError && error.status === 409
                      ? 'errors.conflict'
                      : error instanceof ApiProblemError && error.status === 400
                        ? 'errors.validation'
                        : 'errors.failed';
            setError('root.server', { message: t(message) });
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(open) => {
                if (!open && !pending) setOpen(false);
            }}
        >
            <DialogContent onExitComplete={onClose} closeLabel={t('cancel')} className="box-border max-w-3xl gap-0 p-0 [&_*]:box-border">
                <DialogHeader className="flex-row items-center gap-3 space-y-0 px-5 pt-5 pr-12 text-left sm:px-6 sm:pt-6">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <Wallet aria-hidden="true" className="size-6" />
                    </span>
                    <div>
                        <DialogTitle className="m-0 text-2xl font-semibold">{title}</DialogTitle>
                        <DialogDescription className="mt-1 mb-0">{description}</DialogDescription>
                    </div>
                </DialogHeader>
                <form className="flex min-h-0 flex-1 flex-col overflow-hidden" noValidate onSubmit={handleSubmit(submitHandler)}>
                    <DialogBody className="px-5 py-5 sm:px-6">
                        <fieldset disabled={pending} className="m-0 grid min-w-0 gap-5 border-0 p-0">
                            <WalletKindField form={form} id={id} isEditing={isEditing} lockedKind={wallet?.kind} />
                            <WalletDetailsFields form={form} id={id} accounts={accounts} wallet={wallet} />

                            <FormField id={`${id}-notes`} label={t('fields.notes')} error={errors.notes?.message}>
                                <textarea
                                    id={`${id}-notes`}
                                    className="min-h-20 w-full resize-y rounded-md border border-input bg-background px-3 py-2 [font-family:inherit] text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    placeholder={t('notesPlaceholder')}
                                    maxLength={200}
                                    {...register('notes', {
                                        maxLength: { value: 200, message: t('validation.notes') },
                                    })}
                                    {...fieldAriaProps(`${id}-notes`, errors.notes?.message)}
                                />
                                <span className="text-right text-xs text-muted-foreground">{notes.length}/200</span>
                            </FormField>
                            <div className="grid items-center gap-4 sm:grid-cols-2">
                                {kind !== '' && kind !== 'debit' && (
                                    <SwitchField
                                        id={`${id}-shareable`}
                                        control={control}
                                        name="shareable"
                                        label={t('fields.shareable')}
                                    />
                                )}
                                {kind === 'debit' && (
                                    <p className="m-0 text-sm text-muted-foreground">{t('inheritedSharing')}</p>
                                )}
                                {kind !== '' && (
                                    <p className="m-0 text-sm text-muted-foreground">
                                        {t(hasBalance ? 'includedInTotal' : 'excludedFromTotal')}
                                    </p>
                                )}
                            </div>
                            {!!errors.root?.server && (
                                <p role="alert" className="m-0 text-sm text-destructive">
                                    {errors.root.server.message}
                                </p>
                            )}
                        </fieldset>
                    </DialogBody>
                    <DialogFooter className="border-t border-border px-5 py-4 sm:px-6">
                        <Button type="button" variant="ghost" className="sm:mr-auto" disabled={pending} onClick={() => setOpen(false)}>
                            {t('cancel')}
                        </Button>
                        <Button type="submit" disabled={pending || (needsAccount && accounts.length === 0)}>
                            <SubmitIcon aria-hidden="true" className="size-4" />
                            {actionLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
