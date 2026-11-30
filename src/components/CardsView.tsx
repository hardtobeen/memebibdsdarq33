import React, { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Unlock,
} from 'lucide-react';
import { BankAccount, BankCard, SavingsVault } from '../types/bank';
import { formatCurrency, formatDateShort } from '../utils/formatters';

interface CardsViewProps {
  cards: BankCard[];
  accounts: BankAccount[];
  vaults: SavingsVault[];
  onToggleFreeze: (cardId: string) => void;
  onUpdateLimit: (cardId: string, limit: number) => void;
  onToggleChannel: (
    cardId: string,
    channel: 'onlinePayments' | 'internationalUse' | 'contactless'
  ) => void;
  onIssueVirtualCard: (payload: {
    label: string;
    accountId: string;
    monthlyLimit: number;
  }) => void;
  onMoveVaultFunds: (
    vaultId: string,
    direction: 'deposit' | 'withdraw',
    amount: number
  ) => { ok: boolean; error?: string };
  onCreateVault: (vault: Omit<SavingsVault, 'id' | 'currentAmount'>) => void;
}

export const CardsView: React.FC<CardsViewProps> = ({
  cards,
  accounts,
  vaults,
  onToggleFreeze,
  onUpdateLimit,
  onToggleChannel,
  onIssueVirtualCard,
  onMoveVaultFunds,
  onCreateVault,
}) => {
  const [selectedCardId, setSelectedCardId] = useState(cards[0]?.id || '');
  const [revealNumber, setRevealNumber] = useState(false);
  const [copiedPan, setCopiedPan] = useState(false);

  const [showIssueForm, setShowIssueForm] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newLimit, setNewLimit] = useState('1500');
  const [newAccountId, setNewAccountId] = useState(accounts[0]?.id || 'acc-checking');

  const [activeVaultId, setActiveVaultId] = useState<string | null>(null);
  const [moveMode, setMoveMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [moveAmount, setMoveAmount] = useState('');
  const [moveError, setMoveError] = useState<string | null>(null);

  const [showCreateVault, setShowCreateVault] = useState(false);
  const [vaultName, setVaultName] = useState('');
  const [vaultPurpose, setVaultPurpose] = useState('');
  const [vaultTarget, setVaultTarget] = useState('10000');

  const selectedCard = cards.find((c) => c.id === selectedCardId) || cards[0];

  const handleCopyPan = () => {
    if (!selectedCard) return;
    navigator.clipboard?.writeText(selectedCard.fullNumber.replace(/\s+/g, ''));
    setCopiedPan(true);
    window.setTimeout(() => setCopiedPan(false), 1800);
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const limitVal = Number(newLimit);
    if (!newLabel.trim() || !Number.isFinite(limitVal) || limitVal < 100) return;
    onIssueVirtualCard({
      label: newLabel.trim(),
      accountId: newAccountId,
      monthlyLimit: limitVal,
    });
    setNewLabel('');
    setNewLimit('1500');
    setShowIssueForm(false);
  };

  const handleConfirmVaultMove = (e: React.FormEvent, vaultId: string) => {
    e.preventDefault();
    const parsed = Number(moveAmount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setMoveError('Enter a valid amount greater than $0.00.');
      return;
    }
    const res = onMoveVaultFunds(vaultId, moveMode, parsed);
    if (!res.ok) {
      setMoveError(res.error || 'Could not update vault.');
      return;
    }
    setActiveVaultId(null);
    setMoveAmount('');
    setMoveError(null);
  };

  const handleCreateVault = (e: React.FormEvent) => {
    e.preventDefault();
    const targetVal = Number(vaultTarget);
    if (!vaultName.trim() || !Number.isFinite(targetVal) || targetVal <= 0) return;
    onCreateVault({
      name: vaultName.trim(),
      purpose: vaultPurpose.trim() || 'Savings goal',
      targetAmount: targetVal,
      apy: 4.35,
      targetDate: '2027-06-01',
    });
    setVaultName('');
    setVaultPurpose('');
    setVaultTarget('10000');
    setShowCreateVault(false);
  };

  const cardSurfaceClass = (finish: BankCard['finish']) => {
    if (finish === 'emerald') {
      return 'bg-gradient-to-br from-[#2C2554] via-[#1B192B] to-[#141418] border-[#AB9FF2]/30';
    }
    if (finish === 'titanium') {
      return 'bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-900 border-white/15';
    }
    return 'bg-gradient-to-br from-[#232329] via-[#18181D] to-[#111114] border-white/10';
  };

  return (
    <div className="space-y-8">
      {/* Cards Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Payment Cards
            </h2>
            <p className="text-xs text-zinc-400">
              Manage physical debit, travel credit, and virtual cards
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowIssueForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316] hover:bg-[#BFB6F7] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showIssueForm ? 'Close' : 'Issue Virtual Card'}</span>
          </button>
        </div>

        {showIssueForm && (
          <form
            onSubmit={handleIssueSubmit}
            className="rounded-2xl border border-white/10 bg-[#1E1E22] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Card Label
              </label>
              <input
                type="text"
                placeholder="e.g. Cloud Subscriptions"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Funding Account
              </label>
              <select
                value={newAccountId}
                onChange={(e) => setNewAccountId(e.target.value)}
                className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Monthly Limit (USD)
              </label>
              <input
                type="number"
                inputMode="numeric"
                min="100"
                step="100"
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
                className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 font-mono text-base sm:text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="h-11 sm:h-10 rounded-xl bg-[#AB9FF2] px-4 text-xs font-semibold text-[#131316] hover:bg-[#BFB6F7] whitespace-nowrap"
            >
              Create Card
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="space-y-2">
              {cards.map((card) => {
                const isSelected = card.id === selectedCard?.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setSelectedCardId(card.id);
                      setRevealNumber(false);
                    }}
                    className={`w-full rounded-2xl border p-3.5 text-left transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[#AB9FF2]/60 bg-[#25252C]'
                        : 'border-white/5 bg-[#1E1E22] hover:bg-[#27272D]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {card.label}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        <span>{card.type}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono">•••• {card.last4}</span>
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        card.frozen ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {card.frozen ? 'Frozen' : 'Active'}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedCard && (
              <div
                className={`relative rounded-2xl border p-6 text-white transition-opacity ${cardSurfaceClass(
                  selectedCard.finish
                )} ${selectedCard.frozen ? 'opacity-70' : 'opacity-100'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-white">
                    {selectedCard.network}
                  </span>
                  <span className="text-xs font-medium text-zinc-300">
                    {selectedCard.frozen ? 'Frozen' : selectedCard.type}
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <svg viewBox="0 0 40 30" className="h-7 w-9 text-[#AB9FF2]/80" fill="none">
                    <rect x="1" y="1" width="38" height="28" rx="4" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.16" />
                    <path d="M13 1v28M27 1v28M1 11h12M27 11h12M1 19h12M27 19h12" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                  <span className="font-mono text-xs tracking-wider text-zinc-300 uppercase">
                    {selectedCard.network}
                  </span>
                </div>

                <p className="mt-5 font-mono text-base sm:text-lg tracking-wider sm:tracking-widest tabular-nums">
                  {revealNumber
                    ? selectedCard.fullNumber
                    : `••••  ••••  ••••  ${selectedCard.last4}`}
                </p>

                <div className="mt-5 flex items-end justify-between text-xs">
                  <div>
                    <p className="text-[10px] text-zinc-400">Cardholder</p>
                    <p className="mt-0.5 font-mono font-medium tracking-wider">
                      {selectedCard.holderName}
                    </p>
                  </div>
                  <div className="flex gap-5 tabular-nums">
                    <div>
                      <p className="text-[10px] text-zinc-400">Expires</p>
                      <p className="mt-0.5 font-mono">{selectedCard.expiry}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400">CVV</p>
                      <p className="mt-0.5 font-mono">
                        {revealNumber ? selectedCard.cvv : '•••'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {selectedCard && (
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#1E1E22] p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {selectedCard.label}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Linked to{' '}
                    {accounts.find((a) => a.id === selectedCard.accountId)?.name || 'Checking'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealNumber((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl border border-white/10 bg-white/5 text-xs font-medium text-zinc-200 hover:bg-white/10 whitespace-nowrap"
                  >
                    {revealNumber ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{revealNumber ? 'Hide' : 'Reveal'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyPan}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl border border-white/10 bg-white/5 text-xs font-medium text-zinc-200 hover:bg-white/10 whitespace-nowrap"
                  >
                    {copiedPan ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedPan ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFreeze(selectedCard.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      selectedCard.frozen
                        ? 'bg-[#AB9FF2] text-[#131316] hover:bg-[#BFB6F7]'
                        : 'border border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                    }`}
                  >
                    {selectedCard.frozen ? (
                      <>
                        <Unlock className="h-3.5 w-3.5" />
                        <span>Unfreeze</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>Freeze</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-white">Monthly Spend Limit</p>
                    <p className="text-xs text-zinc-400 tabular-nums">
                      {formatCurrency(selectedCard.spentThisMonth)} spent of{' '}
                      {formatCurrency(selectedCard.monthlyLimit)}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-white tabular-nums">
                    {formatCurrency(selectedCard.monthlyLimit)}
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#AB9FF2] transition-all duration-200"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((selectedCard.spentThisMonth / selectedCard.monthlyLimit) * 100)
                      )}%`,
                    }}
                  />
                </div>

                <input
                  type="range"
                  aria-label="Monthly spend limit"
                  min={500}
                  max={25000}
                  step={500}
                  value={selectedCard.monthlyLimit}
                  onChange={(e) => onUpdateLimit(selectedCard.id, Number(e.target.value))}
                  className="w-full accent-[#AB9FF2] cursor-pointer"
                />
              </div>

              <div className="pt-4 border-t border-white/10 space-y-3">
                {(
                  [
                    {
                      key: 'onlinePayments',
                      title: 'Online & E-Commerce',
                      desc: 'Allow card-not-present web checkouts',
                    },
                    {
                      key: 'internationalUse',
                      title: 'International Transactions',
                      desc: 'Allow merchants billing outside the US',
                    },
                    {
                      key: 'contactless',
                      title: 'Contactless & Mobile Wallet',
                      desc: 'Allow tap-to-pay terminals',
                    },
                  ] as const
                ).map((item) => {
                  const enabled = selectedCard[item.key];
                  return (
                    <div key={item.key} className="flex items-center justify-between gap-4 py-1">
                      <div>
                        <p className="text-sm text-white">{item.title}</p>
                        <p className="text-xs text-zinc-400">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() => onToggleChannel(selectedCard.id, item.key)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          enabled ? 'bg-[#AB9FF2]' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-[#131316] transition-transform ${
                            enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Savings Vaults Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Savings Vaults
            </h2>
            <p className="text-xs text-zinc-400">
              Dedicated goal reserves earning 4.35% APY
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateVault((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-xl border border-white/10 bg-[#1E1E22] text-xs font-medium text-white hover:bg-[#27272D] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5 text-[#AB9FF2]" />
            <span>{showCreateVault ? 'Close' : 'New Vault'}</span>
          </button>
        </div>

        {showCreateVault && (
          <form
            onSubmit={handleCreateVault}
            className="rounded-2xl border border-white/10 bg-[#1E1E22] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Vault Name</label>
              <input
                type="text"
                placeholder="e.g. Home Deposit"
                value={vaultName}
                onChange={(e) => setVaultName(e.target.value)}
                className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Purpose</label>
              <input
                type="text"
                placeholder="Optional note"
                value={vaultPurpose}
                onChange={(e) => setVaultPurpose(e.target.value)}
                className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Target (USD)</label>
              <input
                type="number"
                inputMode="decimal"
                min="100"
                step="100"
                value={vaultTarget}
                onChange={(e) => setVaultTarget(e.target.value)}
                className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 font-mono text-base sm:text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="h-11 sm:h-10 rounded-xl bg-[#AB9FF2] px-4 text-xs font-semibold text-[#131316] hover:bg-[#BFB6F7]"
            >
              Create Vault
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {vaults.map((vault) => {
            const pct = Math.min(100, Math.round((vault.currentAmount / vault.targetAmount) * 100));
            const isEditing = activeVaultId === vault.id;

            return (
              <div
                key={vault.id}
                className="rounded-2xl border border-white/5 bg-[#1E1E22] p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-white">
                      {vault.name}
                    </h3>
                    <span className="font-mono text-xs text-emerald-400 tabular-nums">
                      {vault.apy.toFixed(2)}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{vault.purpose}</p>

                  <div className="mt-4">
                    <div className="flex items-baseline justify-between gap-2 tabular-nums">
                      <span className="font-mono text-lg font-semibold text-white">
                        {formatCurrency(vault.currentAmount)}
                      </span>
                      <span className="font-mono text-xs text-zinc-400">
                        / {formatCurrency(vault.targetAmount)}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#AB9FF2]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      Target {formatDateShort(vault.targetDate)} · {pct}% funded
                    </p>
                  </div>
                </div>

                {isEditing ? (
                  <form onSubmit={(e) => handleConfirmVaultMove(e, vault.id)} className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-300">
                      <span>{moveMode === 'deposit' ? 'Add from Checking' : 'Return to Checking'}</span>
                      <button
                        type="button"
                        onClick={() => setActiveVaultId(null)}
                        className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center text-zinc-400 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="1"
                        step="0.01"
                        placeholder="0.00"
                        value={moveAmount}
                        onChange={(e) => setMoveAmount(e.target.value)}
                        className="flex-1 h-11 sm:h-9 rounded-xl border border-white/10 bg-[#131316] px-3 font-mono text-base sm:text-xs text-white"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="px-4 h-11 sm:h-9 rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316]"
                      >
                        Go
                      </button>
                    </div>
                    {moveError && <p className="text-xs text-rose-400">{moveError}</p>}
                  </form>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVaultId(vault.id);
                        setMoveMode('deposit');
                        setMoveAmount('');
                        setMoveError(null);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316] hover:bg-[#BFB6F7]"
                    >
                      <ArrowDownToLine className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVaultId(vault.id);
                        setMoveMode('withdraw');
                        setMoveAmount('');
                        setMoveError(null);
                      }}
                      disabled={vault.currentAmount <= 0}
                      className="inline-flex items-center justify-center gap-1.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl border border-white/10 bg-white/5 text-xs font-medium text-zinc-200 hover:bg-white/10 disabled:opacity-40"
                    >
                      <ArrowUpFromLine className="h-3.5 w-3.5" />
                      <span>Withdraw</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
