import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  CreditCard,
  Landmark,
  PiggyBank,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { BankAccount, Recipient, SavingsVault, ScheduledBill } from '../types/bank';
import { formatCurrency, formatDateShort } from '../utils/formatters';
import { WalletTab } from './MobileNavDock';

interface ExploreViewProps {
  accounts: BankAccount[];
  recipients: Recipient[];
  bills: ScheduledBill[];
  vaults: SavingsVault[];
  onQuickSendToRecipient: (recipientId: string) => void;
  onPayBill: (billId: string) => { ok: boolean; error?: string };
  onNavigateTab: (tab: WalletTab) => void;
}

const AVATAR_TONES = [
  'bg-emerald-400/20 text-emerald-300',
  'bg-sky-400/20 text-sky-300',
  'bg-amber-400/20 text-amber-300',
  'bg-[#AB9FF2]/20 text-[#AB9FF2]',
];

export const ExploreView: React.FC<ExploreViewProps> = ({
  accounts,
  recipients,
  bills,
  vaults,
  onQuickSendToRecipient,
  onPayBill,
  onNavigateTab,
}) => {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredRecipients = useMemo(() => {
    if (!q) return recipients;
    return recipients.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.bankName.toLowerCase().includes(q)
    );
  }, [recipients, q]);

  const filteredBills = useMemo(() => {
    if (!q) return bills;
    return bills.filter(
      (b) =>
        b.payee.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
    );
  }, [bills, q]);

  const quickCategories = [
    {
      title: 'High-Yield Savings',
      subtitle: `${accounts.find((a) => a.type === 'savings')?.apy.toFixed(2) ?? '4.35'}% APY`,
      icon: PiggyBank,
      tone: 'bg-emerald-500/15 text-emerald-400',
      action: () => onNavigateTab('home'),
    },
    {
      title: 'Treasury Reserve',
      subtitle: `${accounts.find((a) => a.type === 'treasury')?.apy.toFixed(2) ?? '4.85'}% APY`,
      icon: TrendingUp,
      tone: 'bg-sky-500/15 text-sky-400',
      action: () => onNavigateTab('home'),
    },
    {
      title: 'Payment Cards',
      subtitle: 'Physical & Virtual',
      icon: CreditCard,
      tone: 'bg-[#AB9FF2]/15 text-[#AB9FF2]',
      action: () => onNavigateTab('cards'),
    },
    {
      title: 'Goal Vaults',
      subtitle: `${vaults.length} active goals`,
      icon: Sparkles,
      tone: 'bg-amber-500/15 text-amber-400',
      action: () => onNavigateTab('cards'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Search Bar (matching top of Explore screen) */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search payees, bills, or tools..."
            aria-label="Search payees and banking services"
            className="w-full h-11 rounded-full border border-white/10 bg-[#1E1E22] pl-10 pr-10 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#AB9FF2] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('activity')}
          aria-label="Open full ledger"
          className="flex h-11 min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#1E1E22] px-3 font-mono text-xs font-semibold text-white hover:bg-[#27272D]"
        >
          {accounts.length}
        </button>
      </div>

      {/* Category Stack (matching Top Losers / Meme stack in screenshot 1 right) */}
      <div className="rounded-2xl border border-white/5 bg-[#1E1E22] divide-y divide-white/5 overflow-hidden">
        {quickCategories.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.title}
              type="button"
              onClick={cat.action}
              className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cat.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {cat.title}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">
                    {cat.subtitle}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-zinc-500 shrink-0" />
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Top Payees (matching Top Traders Today card in screenshot 1 right) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              Trusted Payees
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('transfer')}
              className="text-xs font-medium text-zinc-400 hover:text-white"
            >
              Manage
            </button>
          </div>

          <div className="rounded-2xl border border-white/5 bg-[#1E1E22] divide-y divide-white/5 overflow-hidden">
            {filteredRecipients.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-400">
                No payees match "{query}".
              </div>
            ) : (
              filteredRecipients.map((rec, idx) => {
                const initials = rec.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const tone = AVATAR_TONES[idx % AVATAR_TONES.length];

                return (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold ${tone}`}
                        >
                          {initials}
                        </span>
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-[#131316] ring-2 ring-[#1E1E22]">
                          {idx + 1}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {rec.name}
                        </p>
                        <p className="text-xs font-medium text-emerald-400 truncate">
                          {rec.bankName} · ···{rec.accountEnding}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onQuickSendToRecipient(rec.id)}
                      className="px-4 py-2 min-h-[44px] rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316] hover:bg-[#BFB6F7] transition-colors whitespace-nowrap shrink-0"
                    >
                      Send
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Linked Bills & Services (matching Trending Sites card in screenshot 1 right) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              Scheduled Payees
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('transfer')}
              className="text-xs font-medium text-zinc-400 hover:text-white"
            >
              See All
            </button>
          </div>

          <div className="rounded-2xl border border-white/5 bg-[#1E1E22] divide-y divide-white/5 overflow-hidden">
            {filteredBills.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-400">
                No scheduled payees match "{query}".
              </div>
            ) : (
              filteredBills.map((bill, idx) => (
                <div
                  key={bill.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-zinc-200">
                        {idx % 2 === 0 ? (
                          <Building2 className="h-5 w-5 text-[#AB9FF2]" />
                        ) : (
                          <Landmark className="h-5 w-5 text-emerald-400" />
                        )}
                      </span>
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-bold text-[#131316] ring-2 ring-[#1E1E22]">
                        {idx + 1}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {bill.payee}
                      </p>
                      <p className="text-xs text-zinc-400 truncate tabular-nums">
                        {formatCurrency(bill.amount)} · Due {formatDateShort(bill.dueDate)}
                      </p>
                    </div>
                  </div>

                  {bill.paidThisCycle ? (
                    <span className="text-xs font-medium text-emerald-400 shrink-0">
                      Paid
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPayBill(bill.id)}
                      aria-label={`Pay ${bill.payee}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-zinc-200 hover:bg-[#AB9FF2] hover:text-[#131316] transition-colors shrink-0"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
