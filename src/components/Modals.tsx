import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Eye, EyeOff, X } from 'lucide-react';
import { BankAccount, Recipient, Transaction } from '../types/bank';
import { formatCurrency, formatDateTime, maskAccountNumber } from '../utils/formatters';

interface ReceiveModalProps {
  open: boolean;
  accounts: BankAccount[];
  onClose: () => void;
}

export const ReceiveModal: React.FC<ReceiveModalProps> = ({
  open,
  accounts,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState(accounts[0]?.id || 'acc-checking');
  const [revealed, setRevealed] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const account = accounts.find((a) => a.id === selectedId) || accounts[0];

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receive-modal-title"
        className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-white/10 bg-[#1E1E22] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 text-white shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-600 sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <h2 id="receive-modal-title" className="font-display text-base font-semibold">
            Receive & Account Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-11 w-11 -mr-2 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Select Account
            </label>
            <select
              value={account?.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({maskAccountNumber(acc.accountNumber)})
                </option>
              ))}
            </select>
          </div>

          {account && (
            <div className="rounded-2xl border border-white/10 bg-[#131316] p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Account Number</span>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-sm text-white tabular-nums">
                    {revealed ? account.accountNumber : maskAccountNumber(account.accountNumber)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRevealed((v) => !v)}
                    aria-label={revealed ? 'Hide account number' : 'Reveal account number'}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:text-white"
                  >
                    {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy('acc', account.accountNumber)}
                    aria-label="Copy account number"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:text-white"
                  >
                    {copiedKey === 'acc' ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Routing (ABA)</span>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-sm text-white tabular-nums">
                    {account.routingNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('rt', account.routingNumber)}
                    aria-label="Copy routing number"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:text-white"
                  >
                    {copiedKey === 'rt' ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">International IBAN</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('iban', account.iban)}
                    className="py-1.5 px-2 text-[#AB9FF2] hover:underline"
                  >
                    {copiedKey === 'iban' ? 'Copied' : 'Copy IBAN'}
                  </button>
                </div>
                <p className="mt-1 font-mono text-[11px] text-zinc-300 break-all">
                  {account.iban}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 min-h-[44px] rounded-xl bg-[#AB9FF2] text-sm font-semibold text-[#131316] hover:bg-[#BFB6F7]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

interface DepositModalProps {
  open: boolean;
  accounts: BankAccount[];
  defaultAccountId?: string;
  onClose: () => void;
  onDeposit: (accountId: string, amount: number, source: string) => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  open,
  accounts,
  defaultAccountId,
  onClose,
  onDeposit,
}) => {
  const [accountId, setAccountId] = useState(defaultAccountId || accounts[0]?.id || 'acc-checking');
  const [amountStr, setAmountStr] = useState('');
  const [source, setSource] = useState('Mobile Check Deposit');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultAccountId) setAccountId(defaultAccountId);
  }, [defaultAccountId]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(amountStr);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter a deposit amount greater than $0.00.');
      return;
    }
    onDeposit(accountId, parsed, source.trim() || 'External Deposit');
    setAmountStr('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deposit-modal-title"
        className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-white/10 bg-[#1E1E22] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 text-white shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-600 sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <h2 id="deposit-modal-title" className="font-display text-base font-semibold">
            Deposit Funds
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-11 w-11 -mr-2 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Destination Account
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({maskAccountNumber(acc.accountNumber)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Source
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
            >
              <option value="Mobile Check Deposit">Mobile Check Deposit</option>
              <option value="External Bank Pull (ACH)">External Bank Pull (ACH)</option>
              <option value="Client Wire Settlement">Client Wire Settlement</option>
              <option value="Direct Payroll Credit">Direct Payroll Credit</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Amount (USD)
            </label>
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 font-mono text-base sm:text-sm text-white tabular-nums focus:border-[#AB9FF2] focus:outline-none"
              autoFocus
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316] hover:bg-[#BFB6F7]"
            >
              Confirm Deposit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface QuickTransferModalProps {
  open: boolean;
  accounts: BankAccount[];
  recipients: Recipient[];
  defaultRecipientId?: string;
  defaultMode?: 'internal' | 'external';
  onClose: () => void;
  onExecuteTransfer: (payload: {
    mode: 'internal' | 'external';
    fromAccountId: string;
    toAccountId?: string;
    recipientId?: string;
    amount: number;
    memo: string;
    speed: 'Instant' | 'ACH' | 'Wire';
  }) => { ok: boolean; error?: string; reference?: string };
}

export const QuickTransferModal: React.FC<QuickTransferModalProps> = ({
  open,
  accounts,
  recipients,
  defaultRecipientId,
  defaultMode,
  onClose,
  onExecuteTransfer,
}) => {
  const [mode, setMode] = useState<'internal' | 'external'>(defaultMode || 'external');
  const [fromId, setFromId] = useState(accounts[0]?.id || 'acc-checking');
  const [toId, setToId] = useState(accounts[1]?.id || 'acc-savings');
  const [recipientId, setRecipientId] = useState(defaultRecipientId || recipients[0]?.id || '');
  const [amountStr, setAmountStr] = useState('');
  const [memo, setMemo] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultRecipientId) {
      setRecipientId(defaultRecipientId);
      setMode('external');
    } else if (defaultMode) {
      setMode(defaultMode);
    }
  }, [defaultRecipientId, defaultMode]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = Number(amountStr);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter an amount greater than $0.00.');
      return;
    }
    if (mode === 'internal' && fromId === toId) {
      setError('Choose two different accounts.');
      return;
    }
    const res = onExecuteTransfer({
      mode,
      fromAccountId: fromId,
      toAccountId: mode === 'internal' ? toId : undefined,
      recipientId: mode === 'external' ? recipientId : undefined,
      amount: parsed,
      memo: memo.trim(),
      speed: mode === 'internal' ? 'Instant' : 'ACH',
    });
    if (!res.ok) {
      setError(res.error || 'Transfer failed.');
      return;
    }
    setAmountStr('');
    setMemo('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-transfer-title"
        className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-white/10 bg-[#1E1E22] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 text-white shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-600 sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <h2 id="quick-transfer-title" className="font-display text-base font-semibold">
            Send Money
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-11 w-11 -mr-2 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#131316] border border-white/5">
          <button
            type="button"
            onClick={() => setMode('external')}
            className={`min-h-[38px] py-1.5 text-xs font-medium rounded-lg ${
              mode === 'external' ? 'bg-[#AB9FF2] text-[#131316] font-semibold' : 'text-zinc-400'
            }`}
          >
            To Recipient
          </button>
          <button
            type="button"
            onClick={() => setMode('internal')}
            className={`min-h-[38px] py-1.5 text-xs font-medium rounded-lg ${
              mode === 'internal' ? 'bg-[#AB9FF2] text-[#131316] font-semibold' : 'text-zinc-400'
            }`}
          >
            Own Accounts
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">From Account</label>
            <select
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({formatCurrency(acc.availableBalance)})
                </option>
              ))}
            </select>
          </div>

          {mode === 'internal' ? (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">To Account</label>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({formatCurrency(acc.balance)})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Recipient</label>
              <select
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
              >
                {recipients.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.name} — {rec.bankName} (···{rec.accountEnding})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Amount (USD)</label>
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 font-mono text-base sm:text-sm text-white tabular-nums focus:border-[#AB9FF2] focus:outline-none"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Memo (Optional)</label>
            <input
              type="text"
              placeholder="Reference note"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316] hover:bg-[#BFB6F7]"
            >
              Submit Transfer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface TransactionDrawerProps {
  transaction: Transaction | null;
  accountName: string;
  onClose: () => void;
  onSaveNote: (txId: string, note: string) => void;
}

export const TransactionDrawer: React.FC<TransactionDrawerProps> = ({
  transaction,
  accountName,
  onClose,
  onSaveNote,
}) => {
  const [note, setNote] = useState(transaction?.note || '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNote(transaction?.note || '');
    setSaved(false);
  }, [transaction]);

  if (!transaction) return null;

  const isCredit = transaction.direction === 'credit';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveNote(transaction.id, note.trim());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Transaction Details"
        className="relative z-10 w-full sm:max-w-md bg-[#18181C] text-white rounded-t-3xl sm:rounded-none max-h-[90dvh] sm:max-h-none sm:h-full border-t sm:border-t-0 sm:border-l border-white/10 px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 flex flex-col justify-between overflow-y-auto"
      >
        <div>
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-600 sm:hidden" aria-hidden="true" />
          <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
            <h2 className="font-display text-base font-semibold">Settlement Receipt</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="flex h-11 w-11 -mr-2 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="py-5 border-b border-white/10">
            <p className="text-xs text-zinc-400">{transaction.merchant}</p>
            <p
              className={`mt-1.5 font-mono text-3xl font-semibold tabular-nums ${
                isCredit ? 'text-emerald-400' : 'text-white'
              }`}
            >
              {isCredit ? `+${formatCurrency(transaction.amount)}` : `-${formatCurrency(transaction.amount)}`}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              <span>{transaction.status}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{formatDateTime(transaction.date)}</span>
            </p>
          </div>

          <dl className="py-4 space-y-3 text-xs border-b border-white/10">
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-400">Reference ID</dt>
              <dd className="font-mono font-medium text-white">{transaction.reference}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-400">Account</dt>
              <dd className="font-medium text-white">{accountName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-400">Category</dt>
              <dd className="font-medium text-white">{transaction.category}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-400">Description</dt>
              <dd className="font-medium text-white text-right">{transaction.description}</dd>
            </div>
            {transaction.cardLast4 && (
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-400">Card Used</dt>
                <dd className="font-mono font-medium text-white">•••• {transaction.cardLast4}</dd>
              </div>
            )}
          </dl>

          <form onSubmit={handleSave} className="pt-4 space-y-3">
            <label htmlFor="tx-memo-input" className="block text-xs font-medium text-zinc-300">
              Personal Ledger Note
            </label>
            <textarea
              id="tx-memo-input"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add an accounting memo or expense tag..."
              className="w-full rounded-xl border border-white/10 bg-[#131316] p-3 text-base sm:text-sm text-white focus:border-[#AB9FF2] focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Note saved</span>
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316]"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-3 min-h-[44px] rounded-xl border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5"
        >
          Close Receipt
        </button>
      </aside>
    </div>
  );
};
