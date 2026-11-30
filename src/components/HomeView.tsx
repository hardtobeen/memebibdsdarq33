import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  DollarSign,
  Landmark,
  PiggyBank,
  QrCode,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { BankAccount, SavingsVault, Transaction } from '../types/bank';
import { formatCurrency, formatDateShort, maskAccountNumber } from '../utils/formatters';
import { CashFlowChart } from './CashFlowChart';
import { WalletTab } from './MobileNavDock';

interface HomeViewProps {
  accounts: BankAccount[];
  selectedAccountId: string; // 'all' or account id
  transactions: Transaction[];
  vaults: SavingsVault[];
  onOpenReceive: () => void;
  onOpenSend: () => void;
  onOpenDeposit: () => void;
  onNavigateTab: (tab: WalletTab) => void;
  onSelectAccount: (accountId: string) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  accounts,
  selectedAccountId,
  transactions,
  vaults,
  onOpenReceive,
  onOpenSend,
  onOpenDeposit,
  onNavigateTab,
  onSelectAccount,
  onSelectTransaction,
}) => {
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const activeAccount =
    selectedAccountId === 'all'
      ? null
      : accounts.find((a) => a.id === selectedAccountId) || null;

  const displayedBalance = activeAccount
    ? activeAccount.balance
    : accounts.reduce((sum, a) => sum + a.balance, 0);

  const novTransactions = transactions.filter(
    (t) =>
      t.date.startsWith('2026-11') &&
      t.category !== 'Internal Transfer' &&
      t.status !== 'Declined' &&
      (!activeAccount || t.accountId === activeAccount.id)
  );
  const novInflow = novTransactions
    .filter((t) => t.direction === 'credit')
    .reduce((s, t) => s + t.amount, 0);
  const novOutflow = novTransactions
    .filter((t) => t.direction === 'debit')
    .reduce((s, t) => s + t.amount, 0);
  const netDelta = novInflow - novOutflow;
  const pctChange =
    displayedBalance > 0 ? (netDelta / displayedBalance) * 100 : 0;

  const recentTransactions = [...transactions]
    .filter((t) => !activeAccount || t.accountId === activeAccount.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  const accountIcon = (type: BankAccount['type']) => {
    if (type === 'checking') return Landmark;
    if (type === 'savings') return PiggyBank;
    return TrendingUp;
  };

  const accountAccent = (type: BankAccount['type']) => {
    if (type === 'checking') return 'bg-[#AB9FF2]/15 text-[#AB9FF2]';
    if (type === 'savings') return 'bg-emerald-500/15 text-emerald-400';
    return 'bg-sky-500/15 text-sky-400';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Primary Mobile-Style Wallet Column */}
      <div className="lg:col-span-5 space-y-5">
        {/* Centered Balance Hero */}
        <section className="pt-2 pb-1 text-center">
          <p className="text-xs font-medium text-zinc-400">
            {activeAccount ? activeAccount.name : 'Total Cash & Reserves'}
          </p>
          <p className="mt-1.5 font-display text-[34px] sm:text-[42px] font-bold tracking-tight text-white tabular-nums">
            {formatCurrency(displayedBalance)}
          </p>
          <div className="mt-2 inline-flex items-center justify-center gap-2 text-sm tabular-nums">
            <span
              className={`font-medium ${
                netDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatCurrency(netDelta, true)}
            </span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                netDelta >= 0
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-rose-500/15 text-rose-400'
              }`}
            >
              {pctChange >= 0 ? `+${pctChange.toFixed(2)}%` : `${pctChange.toFixed(2)}%`}
            </span>
          </div>
        </section>

        {/* 4-Button Action Row (Receive, Send, Transfer, Deposit) */}
        <section className="grid grid-cols-4 gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenReceive}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/5 bg-[#1E1E22] py-3.5 px-1.5 sm:px-2 min-h-[74px] hover:bg-[#27272D] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AB9FF2]"
          >
            <QrCode className="h-5 w-5 text-[#AB9FF2]" />
            <span className="text-xs font-medium text-zinc-200 whitespace-nowrap">
              Receive
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSend}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/5 bg-[#1E1E22] py-3.5 px-1.5 sm:px-2 min-h-[74px] hover:bg-[#27272D] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AB9FF2]"
          >
            <Send className="h-5 w-5 text-[#AB9FF2]" />
            <span className="text-xs font-medium text-zinc-200 whitespace-nowrap">
              Send
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('transfer')}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/5 bg-[#1E1E22] py-3.5 px-1.5 sm:px-2 min-h-[74px] hover:bg-[#27272D] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AB9FF2]"
          >
            <ArrowLeftRight className="h-5 w-5 text-[#AB9FF2]" />
            <span className="text-xs font-medium text-zinc-200 whitespace-nowrap">
              Transfer
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenDeposit}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/5 bg-[#1E1E22] py-3.5 px-1.5 sm:px-2 min-h-[74px] hover:bg-[#27272D] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AB9FF2]"
          >
            <DollarSign className="h-5 w-5 text-[#AB9FF2]" />
            <span className="text-xs font-medium text-zinc-200 whitespace-nowrap">
              Deposit
            </span>
          </button>
        </section>

        {/* Dismissible Promo / Yield Banner */}
        {!bannerDismissed && (
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/5 bg-[#1E1E22] p-3.5">
            <button
              type="button"
              onClick={() => onNavigateTab('cards')}
              className="flex flex-1 items-center gap-3.5 text-left min-w-0 focus:outline-none"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#AB9FF2] text-[#131316]">
                <Sparkles className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  Earn 4.85% APY on Reserves
                </p>
                <p className="text-xs text-zinc-400 truncate">
                  Allocate funds into goal vaults with instant liquidity
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss notice"
              className="flex h-11 w-11 -mr-1.5 shrink-0 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/5 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Treasury / Quick Yield Highlight Card (like Perps card in screenshot 2) */}
        <section className="space-y-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('cards')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-[#AB9FF2] transition-colors"
          >
            <span>Vaults & Yield</span>
            <ChevronRight className="h-4 w-4 text-zinc-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('cards')}
            className="w-full flex items-center gap-3.5 rounded-2xl border border-white/5 bg-[#1E1E22] p-4 text-left hover:bg-[#27272D] transition-colors"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#AB9FF2]/15 text-[#AB9FF2]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">
                {vaults.length} Active Savings Vaults
              </p>
              <p className="text-xs text-zinc-400 truncate tabular-nums">
                {formatCurrency(vaults.reduce((s, v) => s + v.currentAmount, 0))} allocated · Up to 4.35% APY
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" />
          </button>
        </section>

        {/* Accounts Stack (like Tokens list in screenshots) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => onSelectAccount('all')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-[#AB9FF2] transition-colors"
            >
              <span>Accounts</span>
              <ChevronRight className="h-4 w-4 text-zinc-400" />
            </button>
            {activeAccount && (
              <button
                type="button"
                onClick={() => onSelectAccount('all')}
                className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center text-xs font-medium text-[#AB9FF2] hover:underline"
              >
                Show All
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {accounts.map((acc) => {
              const Icon = accountIcon(acc.type);
              const isSelected = selectedAccountId === acc.id;
              const monthlyInterest = (acc.balance * (acc.apy / 100)) / 12;

              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onSelectAccount(isSelected ? 'all' : acc.id)}
                  className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#AB9FF2]/60 bg-[#25252C]'
                      : 'border-white/5 bg-[#1E1E22] hover:bg-[#27272D]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${accountAccent(
                        acc.type
                      )}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {acc.name}
                      </p>
                      <p className="text-xs text-zinc-400 font-mono tabular-nums truncate">
                        {maskAccountNumber(acc.accountNumber)} · {acc.apy.toFixed(2)}% APY
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <p className="font-mono text-sm font-semibold text-white">
                      {formatCurrency(acc.balance)}
                    </p>
                    <p className="font-mono text-xs text-emerald-400">
                      +{formatCurrency(monthlyInterest)}/mo
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Desktop Expansion Column: Cash Flow & Recent Activity */}
      <div className="lg:col-span-7 space-y-5">
        <CashFlowChart transactions={transactions} />

        <section className="rounded-2xl border border-white/10 bg-[#1E1E22] overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-white/10">
            <div className="min-w-0 pr-2">
              <h2 className="font-display text-sm font-semibold text-white">
                Recent Activity
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5 truncate">
                {activeAccount
                  ? `Filtered to ${activeAccount.name}`
                  : 'All accounts · Tap any row for receipt details'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('activity')}
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 text-xs font-medium text-[#AB9FF2] hover:text-[#BFB6F7] whitespace-nowrap py-1.5 px-2.5 rounded-lg hover:bg-white/5 shrink-0"
            >
              <span>See All</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {recentTransactions.map((tx) => {
              const isCredit = tx.direction === 'credit';
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        isCredit
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-white/5 text-zinc-300'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {tx.merchant}
                      </p>
                      <p className="text-xs text-zinc-400 truncate">
                        <span>{tx.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{formatDateShort(tx.date)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <p
                      className={`font-mono text-sm font-semibold ${
                        isCredit ? 'text-emerald-400' : 'text-white'
                      }`}
                    >
                      {isCredit ? `+${formatCurrency(tx.amount)}` : `-${formatCurrency(tx.amount)}`}
                    </p>
                    <p
                      className={`text-[11px] ${
                        tx.status === 'Pending' ? 'text-amber-400' : 'text-zinc-500'
                      }`}
                    >
                      {tx.status}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
