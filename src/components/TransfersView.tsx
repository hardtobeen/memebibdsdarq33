import React, { useState } from 'react';
import { CheckCircle2, Plus, Send, ShieldCheck, UserPlus } from 'lucide-react';
import { BankAccount, Recipient, ScheduledBill, TransactionCategory } from '../types/bank';
import { formatCurrency, formatDateShort, maskAccountNumber } from '../utils/formatters';

interface TransfersViewProps {
  accounts: BankAccount[];
  recipients: Recipient[];
  bills: ScheduledBill[];
  onExecuteTransfer: (payload: {
    mode: 'internal' | 'external';
    fromAccountId: string;
    toAccountId?: string;
    recipientId?: string;
    amount: number;
    memo: string;
    speed: 'Instant' | 'ACH' | 'Wire';
  }) => { ok: boolean; error?: string; reference?: string };
  onAddRecipient: (recipient: Omit<Recipient, 'id'>) => Recipient;
  onPayBill: (billId: string) => { ok: boolean; error?: string };
  onToggleAutopay: (billId: string) => void;
  onAddBill: (bill: Omit<ScheduledBill, 'id' | 'paidThisCycle'>) => void;
}

export const TransfersView: React.FC<TransfersViewProps> = ({
  accounts,
  recipients,
  bills,
  onExecuteTransfer,
  onAddRecipient,
  onPayBill,
  onToggleAutopay,
  onAddBill,
}) => {
  const [mode, setMode] = useState<'internal' | 'external'>('internal');
  const [fromAccountId, setFromAccountId] = useState(accounts[0]?.id || 'acc-checking');
  const [toAccountId, setToAccountId] = useState(accounts[1]?.id || 'acc-savings');
  const [recipientId, setRecipientId] = useState(recipients[0]?.id || '');
  const [amountStr, setAmountStr] = useState('');
  const [memo, setMemo] = useState('');
  const [speed, setSpeed] = useState<'Instant' | 'ACH' | 'Wire'>('ACH');
  const [formError, setFormError] = useState<string | null>(null);
  const [receiptRef, setReceiptRef] = useState<string | null>(null);

  const [showNewRecipient, setShowNewRecipient] = useState(false);
  const [newRecName, setNewRecName] = useState('');
  const [newRecBank, setNewRecBank] = useState('');
  const [newRecEnding, setNewRecEnding] = useState('');
  const [newRecType, setNewRecType] = useState<Recipient['type']>('Individual');

  const [showNewBill, setShowNewBill] = useState(false);
  const [billPayee, setBillPayee] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDue, setBillDue] = useState('2026-12-18');
  const [billFreq, setBillFreq] = useState<ScheduledBill['frequency']>('Monthly');

  const sourceAccount = accounts.find((a) => a.id === fromAccountId);

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setReceiptRef(null);

    const parsedAmount = Number(amountStr);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter a valid amount greater than $0.00.');
      return;
    }

    if (mode === 'internal' && fromAccountId === toAccountId) {
      setFormError('Source and destination accounts must differ.');
      return;
    }

    const result = onExecuteTransfer({
      mode,
      fromAccountId,
      toAccountId: mode === 'internal' ? toAccountId : undefined,
      recipientId: mode === 'external' ? recipientId : undefined,
      amount: parsedAmount,
      memo: memo.trim(),
      speed: mode === 'internal' ? 'Instant' : speed,
    });

    if (!result.ok) {
      setFormError(result.error || 'Transfer failed.');
      return;
    }

    setReceiptRef(result.reference || 'ALD-CONFIRMED');
    setAmountStr('');
    setMemo('');
  };

  const handleCreateRecipient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecName.trim() || !newRecBank.trim() || newRecEnding.trim().length < 4) return;
    const created = onAddRecipient({
      name: newRecName.trim(),
      bankName: newRecBank.trim(),
      accountEnding: newRecEnding.trim().slice(-4),
      routingNumber: '021000021',
      type: newRecType,
    });
    setRecipientId(created.id);
    setNewRecName('');
    setNewRecBank('');
    setNewRecEnding('');
    setShowNewRecipient(false);
  };

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(billAmount);
    if (!billPayee.trim() || !Number.isFinite(parsed) || parsed <= 0) return;
    onAddBill({
      payee: billPayee.trim(),
      category: 'Housing & Utilities' as TransactionCategory,
      amount: parsed,
      dueDate: billDue,
      autopay: false,
      accountId: 'acc-checking',
      frequency: billFreq,
    });
    setBillPayee('');
    setBillAmount('');
    setShowNewBill(false);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <section className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#1E1E22] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Move Money
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Transfer between your accounts or send to external payees
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[#131316] p-1 border border-white/5 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setMode('internal');
                setFormError(null);
                setReceiptRef(null);
              }}
              className={`px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'internal'
                  ? 'bg-[#AB9FF2] text-[#131316] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Internal
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('external');
                setFormError(null);
                setReceiptRef(null);
              }}
              className={`px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'external'
                  ? 'bg-[#AB9FF2] text-[#131316] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              External Payee
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmitTransfer} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                From Account
              </label>
              <select
                value={fromAccountId}
                onChange={(e) => setFromAccountId(e.target.value)}
                className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white focus:border-[#AB9FF2] focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({formatCurrency(acc.availableBalance)})
                  </option>
                ))}
              </select>
              {sourceAccount && (
                <p className="mt-1.5 text-xs text-zinc-400 tabular-nums">
                  Available: {formatCurrency(sourceAccount.availableBalance)} · {maskAccountNumber(sourceAccount.accountNumber)}
                </p>
              )}
            </div>

            {mode === 'internal' ? (
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  To Account
                </label>
                <select
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white focus:border-[#AB9FF2] focus:outline-none"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatCurrency(acc.balance)})
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-emerald-400">
                  Instant settlement · $0.00 fee
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Recipient
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewRecipient((v) => !v)}
                    className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 px-2 -my-2 sm:my-0 text-xs font-medium text-[#AB9FF2] hover:underline"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{showNewRecipient ? 'Cancel' : 'New Payee'}</span>
                  </button>
                </div>
                <select
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white focus:border-[#AB9FF2] focus:outline-none"
                >
                  {recipients.map((rec) => (
                    <option key={rec.id} value={rec.id}>
                      {rec.name} — {rec.bankName} (···{rec.accountEnding})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {mode === 'external' && showNewRecipient && (
            <div className="rounded-xl border border-white/10 bg-[#131316] p-4 space-y-3">
              <p className="text-xs font-semibold text-white">Add External Recipient</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Recipient name"
                  value={newRecName}
                  onChange={(e) => setNewRecName(e.target.value)}
                  className="h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-3 text-base sm:text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Bank name"
                  value={newRecBank}
                  onChange={(e) => setNewRecBank(e.target.value)}
                  className="h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-3 text-base sm:text-sm text-white"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Account ending (4+ digits)"
                  value={newRecEnding}
                  onChange={(e) => setNewRecEnding(e.target.value)}
                  className="h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-3 font-mono text-base sm:text-sm text-white"
                />
                <div className="flex gap-2">
                  <select
                    value={newRecType}
                    onChange={(e) => setNewRecType(e.target.value as Recipient['type'])}
                    className="flex-1 h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-2.5 text-base sm:text-sm text-white"
                  >
                    <option value="Individual">Individual</option>
                    <option value="Business">Business</option>
                    <option value="External Account">External</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleCreateRecipient}
                    className="px-4 h-11 sm:h-10 rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316] whitespace-nowrap"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Amount (USD)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-zinc-400">
                  $
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] pl-8 pr-3 font-mono text-base sm:text-sm text-white tabular-nums focus:border-[#AB9FF2] focus:outline-none"
                />
              </div>
            </div>

            {mode === 'external' ? (
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Delivery Rail
                </label>
                <div className="grid grid-cols-3 gap-1 h-11 p-1 rounded-xl border border-white/10 bg-[#131316]">
                  {(['ACH', 'Instant', 'Wire'] as const).map((rail) => (
                    <button
                      key={rail}
                      type="button"
                      onClick={() => setSpeed(rail)}
                      className={`rounded-lg text-xs font-medium transition-colors ${
                        speed === rail
                          ? 'bg-[#AB9FF2] text-[#131316] font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {rail}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Memo (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Monthly reserve"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white focus:border-[#AB9FF2] focus:outline-none"
                />
              </div>
            )}
          </div>

          {mode === 'external' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Reference Note (Optional)
              </label>
              <input
                type="text"
                placeholder="Invoice number or memo"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="w-full h-11 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white focus:border-[#AB9FF2] focus:outline-none"
              />
            </div>
          )}

          {formError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
              {formError}
            </div>
          )}

          {receiptRef && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Transfer submitted · Reference <strong className="font-mono">{receiptRef}</strong>
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-[#AB9FF2] shrink-0" />
              <span>Protected by dual-ledger verification</span>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#AB9FF2] text-sm font-semibold text-[#131316] hover:bg-[#BFB6F7] transition-colors whitespace-nowrap"
            >
              <Send className="h-4 w-4" />
              <span>{mode === 'internal' ? 'Complete Transfer' : `Send via ${speed}`}</span>
            </button>
          </div>
        </form>
      </section>

      <section className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#1E1E22] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Scheduled Bills
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Recurring payees and autopay switches
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewBill((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-white/10 bg-white/5 text-xs font-medium text-white hover:bg-white/10 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-[#AB9FF2]" />
            <span>{showNewBill ? 'Close' : 'Add Bill'}</span>
          </button>
        </div>

        {showNewBill && (
          <form
            onSubmit={handleCreateBill}
            className="p-4 bg-[#131316] border-b border-white/10 space-y-3"
          >
            <input
              type="text"
              placeholder="Payee name"
              value={billPayee}
              onChange={(e) => setBillPayee(e.target.value)}
              className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-3 text-base sm:text-sm text-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="number"
                inputMode="decimal"
                min="1"
                step="0.01"
                placeholder="Amount"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                className="h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-3 font-mono text-base sm:text-sm text-white"
              />
              <input
                type="date"
                value={billDue}
                onChange={(e) => setBillDue(e.target.value)}
                className="h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-2.5 text-base sm:text-xs text-white"
              />
              <select
                value={billFreq}
                onChange={(e) => setBillFreq(e.target.value as ScheduledBill['frequency'])}
                className="h-11 sm:h-10 rounded-xl border border-white/10 bg-[#1E1E22] px-2.5 text-base sm:text-xs text-white"
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="One-Time">One-Time</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full h-11 sm:h-10 rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316]"
            >
              Save Bill
            </button>
          </form>
        )}

        <div className="divide-y divide-white/5">
          {bills.map((bill) => (
            <div key={bill.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {bill.payee}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {bill.frequency} · Due {formatDateShort(bill.dueDate)}
                  </p>
                </div>
                <p className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                  {formatCurrency(bill.amount)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={bill.autopay}
                  onClick={() => onToggleAutopay(bill.id)}
                  className="inline-flex items-center gap-2 text-xs text-zinc-300 min-h-[44px] sm:min-h-0 py-1"
                >
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      bill.autopay ? 'bg-[#AB9FF2]' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#131316] transition-transform ${
                        bill.autopay ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </span>
                  <span>Autopay {bill.autopay ? 'On' : 'Off'}</span>
                </button>

                {bill.paidThisCycle ? (
                  <span className="text-xs font-medium text-emerald-400">
                    Paid This Cycle
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPayBill(bill.id)}
                    className="px-4 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white hover:bg-[#AB9FF2] hover:text-[#131316] transition-colors whitespace-nowrap"
                  >
                    Pay Now
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
