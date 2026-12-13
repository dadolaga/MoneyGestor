# Portafogli

The live route uses [WalletsDashboard.tsx](WalletsDashboard.tsx), the shared
[WalletEditorDialog.tsx](WalletEditorDialog.tsx) and [wallet-adapter.ts](wallet-adapter.ts). Styles use
Tailwind and existing semantic tokens. Header and sidebar are unchanged.

## Component structure

`WalletsDashboard.tsx` owns API loading, selection, mutations and dialog state, and composes:

- [WalletsSummary.tsx](WalletsSummary.tsx): balance, wallet count and monthly totals.
- [WalletCardsList.tsx](WalletCardsList.tsx): selectable wallet cards.
- [WalletsTable.tsx](WalletsTable.tsx): wallet rows and selection/edit/delete callbacks.
- [WalletDetails.tsx](WalletDetails.tsx): selected wallet information and action callbacks.
- [WalletMovements.tsx](WalletMovements.tsx): recent movements and their loading/error/empty states.
- [WalletDistributions.tsx](WalletDistributions.tsx): wealth chart and breakdown by type.

The editor is split by responsibility:

- [WalletEditorDialog.tsx](WalletEditorDialog.tsx): dialog, submission and server errors.
- [WalletKindField.tsx](WalletKindField.tsx) and [WalletDetailsFields.tsx](WalletDetailsFields.tsx): type choice and
  the fields that depend on it.
- [useWalletFieldRules.ts](useWalletFieldRules.ts): localized validation of text, amounts and days.
- [wallet-form.ts](wallet-form.ts): form defaults and conversion of the form into a `WalletDraft`, without UI.

The wealth chart drawing is in [WealthPie.tsx](WealthPie.tsx), loaded separately from the page.
Small section-specific components stay in their section's file. Shared wallet marks/status live in
[WalletDisplay.tsx](WalletDisplay.tsx), localized amounts and type labels in
[useWalletFormatting.ts](useWalletFormatting.ts), and wallet, editor and preview models in
[wallet-model.ts](wallet-model.ts). Presentation components receive data and callbacks; they do not
fetch data or duplicate the page's state.

Component files use PascalCase, hooks use the `use` prefix, and supporting modules use `wallet-*.ts`.
The editor uses the same `WalletDraft`, wallet kinds and icons for creation and editing.
`wallet-adapter.ts` converts between API wallets, `WalletDraft` and the preview model.

## Design-system preview

[WalletsPreview.tsx](WalletsPreview.tsx) is used by `/design-system` to display fixture data and feature states
without API calls. Its `WalletPreviewModel` contains only the fields displayed by that preview. The obsolete
standalone page, local-only dialog and their chart have been removed; the live route has one shared editor.
[wallet-adapter.test.ts](wallet-adapter.test.ts) and [wallet-form.test.ts](wallet-form.test.ts) cover the conversions.

## Persistent API integration

- GET /api/v1/wallets loads wallets, balances, type and account/card metadata.
- GET /api/v1/dashboard supplies monthly income/expenses.
- GET /api/v1/transactions supplies the last five movements for the selected wallet. For debit cards it reads the linked
  account and labels that list accordingly.
- POST /api/v1/wallets creates a wallet; PUT /api/v1/wallets/{id} edits it; DELETE /api/v1/wallets/{id} deletes it after
  confirmation.
- Mutations use the shared cookie/antiforgery client. After success the list is fetched again. There are no temporary
  negative IDs, hidden server rows, page-only saves or local storage.
- The form stays open on errors, shows server field errors and preserves entered values. Known validation reasons are
  translated beside the affected field, including attempts to change the immutable wallet type. Pending requests disable
  form controls and prevent dismissal. Delete failures remain in the confirmation. If a mutation succeeds but refreshing
  fails, the editor closes and the page offers a retry; repeating the create request is not needed.

## Selection and presentation

On wide desktop layouts, the table fills the remaining page height and scrolls internally,
with its title and column headings kept visible. The adjacent distribution panels scroll separately
when needed. Narrow layouts bound the table to 60dvh while retaining normal page scrolling.
The wealth distribution row respects its content's minimum height, including the heading, chart,
legend and padding, so the doughnut stays inside its card when the side panel scrolls.

No wallet is selected initially. Clicking a card or table name selects it; clicking the active card again or Clear
selection deselects it. Without a selection the table is shown; with a selection the detail replaces it. The
distributions stay alongside this content. Wallet cards keep a fixed width in a single horizontal row. The row scrolls
with native touch gestures or mouse dragging, with no automatic scrolling. Dragging does not select a wallet; clicking
or activating a card with the keyboard keeps the selection behaviour above. The page fills the shell's available height,
with the table/detail panel and distributions stretching together on desktop. Roomier table and detail rows, a larger
wealth chart and type bars improve readability. The chart legend stacks below the chart when its panel is narrow;
smaller screens keep the normal page scroll and horizontal table scroll so content remains accessible. While loading,
summary, table and distribution card frames are already present with empty data areas; the wallet row reserves one
non-interactive empty card. No balances, chart or empty-state messages are shown before the corresponding request
completes. Loading remains announced to assistive technology. Panel content fades in with a small upward motion. Wallet
cards enter from left to right when mounted, including newly added wallets, and lift slightly on mouse hover. Existing
cards do not replay their entrance when selection or data changes. All effects respect reduced-motion preferences. The
wealth doughnut draws its segments when data arrives and animates distribution updates. Type bars grow from left to
right on entry and transition to their new widths when balances change. Reduced-motion preferences also disable chart
and bar animations, including changes to that preference while the page is open. Styles live in
`src/styles/wallets.css`. After loading, the wallet row is empty when no wallets exist; the table shows the empty-state
message and distribution panels remain visible. Table actions are pencil/edit and trash/delete. Creation and editing
preserve the current selection. Delete clears a removed selection. The same editor preselects all persisted metadata,
including a colour outside the palette. On submit, the editor resolves the linked account from the validated form values
rather than a watched render snapshot. The account must still be present in the available current accounts. Opening
balances and wallet types are selected only on creation. During editing, the opening balance is read-only and the other
types are disabled; explanatory text describes both restrictions. Locked controls use the global darker backgrounds and
muted text from `src/app/globals.css`. The update contract does not accept opening balances and the backend rejects any
change of kind.

## Types and backend rules

| Type            | Independent balance | Linked account                 | Wealth total |
| --------------- | ------------------- | ------------------------------ | ------------ |
| Current account | Yes                 | No                             | Included     |
| Prepaid         | Yes                 | No                             | Included     |
| Debit           | No                  | Owned current account required | Excluded     |
| Credit          | No                  | Owned current account required | Excluded     |
| Cash            | Yes                 | No                             | Included     |

Name, colour and type are common. Icons follow the type. Non-cash types require an institution. Currency is EUR; debit
inherits currency/sharing from its account. IBAN is optional for current accounts and prepaid cards. Cards have network,
optional last four digits and optional expiry. Credit also records limit, current spending, statement closing day and
payment day. Notes are optional (200 characters). Shareable records a preference; it does not grant access to other
users. Only relevant fields are submitted. All type changes are rejected by the backend. Own balances, metadata and
inclusion flags come from the API; the frontend formats and displays them. Transactions/transfers currently select
balance-owning wallets. The backend also rejects direct balance changes for debit/credit cards. Credit spending is
stored metadata: billing automation and a card ledger are outside this CRUD change. Debit movements shown here belong to
the linked account, not to an independent card ledger.

The editor sends RGB colourValue; the backend reuses an available colour or creates a private colour inside the wallet
transaction. Existing colourId clients remain supported, without adding a colour API. Existing balance containers
migrate to type bank / EUR and retain their names, amounts and colours. See
[the API contract](../../../../docs/openapi/v1.json).

Deletion is persistent and requires no movements and no linked cards. Foreign resources remain 404. The backend checks
these rules under wallet locks; the UI does not hide failures or remove rows optimistically.

## Deployment prerequisite

Prepare a database with the schema version required by the API through the
[manual initialization/export/import workflow](../../../../backend/ExportImportApplication/README.md).
Startup validates the database in read-only mode and refuses missing or incompatible versions.

## Still deferred

- Connect account, transfer, add movement and view-all actions open the shared
  [ComingSoonDialog](../../components/shared/coming-soon-dialog.tsx). It shows a wrench icon, a Coming soon badge,
  localized explanatory text and one dismissal button. The reference's information panel, progress status, return button
  and interest link are omitted. These actions still do not perform account connections or movement operations.
- Available/book balance distinctions, bank sync status, last sync time, monthly balance comparisons and historical
  sparklines are unavailable; the UI does not fabricate them.
- Real bank connections, sharing permissions/invitations and automated credit billing are not implemented.
- Exact filled/coloured reference artwork and category-specific movement icons are unavailable. Existing Iconify bank,
  card, cash, pencil, trash and directional icons are reused.
