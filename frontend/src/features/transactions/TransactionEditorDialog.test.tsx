import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/client';
import type { ApiTransaction } from '@/lib/api/client';
import { apiTransaction, apiTransactionType, apiWallet } from '@/test/api-fixtures';

import { TransactionEditorDialog } from './TransactionEditorDialog';
import messages from '../../../messages/it/movements.json';

const { editor, dialog } = messages.Movements;

const transaction = apiTransaction({ description: 'Pranzo' });

function renderEditor(editedTransaction?: ApiTransaction) {
    const onSaved = vi.fn();
    render(
        <NextIntlClientProvider locale="it" messages={messages} timeZone="Europe/Rome">
            <TransactionEditorDialog
                wallets={[apiWallet()]}
                types={[apiTransactionType()]}
                walletId={1}
                typeId={10}
                transaction={editedTransaction}
                metadataLoading={false}
                metadataError=""
                onRetry={vi.fn()}
                onClose={vi.fn()}
                onSaved={onSaved}
                onCategoryCreated={vi.fn()}
            />
        </NextIntlClientProvider>,
    );
    return onSaved;
}

const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByRole('textbox', { name: new RegExp(`^${label}`) }), { target: { value } });

const submit = (label: string) => fireEvent.click(screen.getByRole('button', { name: label }));

describe('TransactionEditorDialog', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('creates an expense reading an Italian amount with a thousands separator', async () => {
        const create = vi.spyOn(apiClient, 'createTransaction').mockResolvedValue(transaction);
        const onSaved = renderEditor();

        fill(dialog.amount, '1.500');
        fill(dialog.description, 'Affitto');
        submit(editor.create);

        await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
        expect(create).toHaveBeenCalledWith(
            expect.objectContaining({ value: -1500, description: 'Affitto', walletId: 1, typeId: 10, destinationWalletId: null }),
        );
    });

    it('updates an existing movement', async () => {
        const update = vi.spyOn(apiClient, 'updateTransaction').mockResolvedValue(transaction);
        const onSaved = renderEditor(transaction);

        fill(dialog.amount, '25,50');
        submit(editor.save);

        await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
        expect(update).toHaveBeenCalledWith(7, expect.objectContaining({ value: -25.5, date: '2026-03-15' }));
    });

    it('does not call the API with an invalid amount', async () => {
        const create = vi.spyOn(apiClient, 'createTransaction').mockResolvedValue(transaction);
        renderEditor();

        fill(dialog.amount, '0');
        fill(dialog.description, 'Affitto');
        submit(editor.create);

        expect(await screen.findByText(dialog.invalidAmount)).toBeInTheDocument();
        expect(create).not.toHaveBeenCalled();
    });

    it('keeps the editor open and explains a failed save', async () => {
        vi.spyOn(apiClient, 'createTransaction').mockRejectedValue(new Error('offline'));
        const onSaved = renderEditor();

        fill(dialog.amount, '10');
        fill(dialog.description, 'Affitto');
        submit(editor.create);

        expect(await screen.findByText(editor.saveFailed)).toBeInTheDocument();
        expect(onSaved).not.toHaveBeenCalled();
    });
});
