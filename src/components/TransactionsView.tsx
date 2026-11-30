import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Download, Search, X } from 'lucide-react';
import { BankAccount, Transaction, TransactionCategory } from '../types/bank';
import {
  exportTransactionsToCsv,
  formatCurrency,
  formatDateShort,
} from '../utils/formatters';

interface TransactionsViewProps {
  transactions: Transaction[];
  accounts: BankAccount[];
  onSelectTransaction: (tx: Transaction) => void;
}

const CATEGORIES: TransactionCategory[] = [
  'Payroll & Income',
  'Housing & Utilities',
  'Dining & Groceries',
  'Software & Cloud',
  'Travel & Transit',
  'Internal Transfer',
  'Investments',
  'Wire & ACH',
];

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  accounts,
  onSelectTransaction,
}) => {
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const accountNames = useMemo(() => {
    return accounts.reduce<Record<string, string>>((acc, item) => {
      acc[item.id] = item.name;
      return acc;
    }, {});
  }, [accounts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (accountFilter !== 'all' && tx.accountId !== accountFilter) return false;
        if (directionFilter !== 'all' && tx.direction !== directionFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (q) {
          const hay = `${tx.merchant} ${tx.description} ${tx.reference} ${tx.note || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, search, accountFilter, directionFilter, categoryFilter]);

  const totals = useMemo(() => {
    let credits = 0;
    let debits = 0;
    for (const tx of filtered) {
      if (tx.direction === 'credit') credits += tx.amount;
      else debits += tx.amount;
    }
    return { credits, debits };
  }, [filtered]);

  const hasFilters =
    search !== '' ||
    accountFilter !== 'all' ||
    directionFilter !== 'all' ||
    categoryFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setAccountFilter('all');
    setDirectionFilter('all');
    setCategoryFilter('all');
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#1E1E22] overflow-hidden">
      <div className="p-5 border-b border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Activity Ledger
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
              {filtered.length} entries · In {formatCurrency(totals.credits)} · Out{' '}
              {formatCurrency(totals.debits)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => exportTransactionsToCsv(filtered, accountNames)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl border border-white/10 bg-white/5 text-xs font-medium text-white hover:bg-white/10 disabled:opacity-40 whitespace-nowrap self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5 text-[#AB9FF2]" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search merchant, reference, or note..."
              aria-label="Search transactions"
              className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] pl-9 pr-10 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#AB9FF2] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by account"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
            >
              <option value="all">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-11 sm:h-10 rounded-xl border border-white/10 bg-[#131316] px-3 text-base sm:text-sm text-white"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 inline-flex h-11 sm:h-10 p-1 rounded-xl border border-white/10 bg-[#131316]">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'credit', label: 'In' },
                { id: 'debit', label: 'Out' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDirectionFilter(opt.id)}
                className={`flex-1 rounded-lg text-xs font-medium transition-colors ${
                  directionFilter === opt.id
                    ? 'bg-[#AB9FF2] text-[#131316] font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-medium text-white">No matching transactions</p>
          <p className="mt-1 text-xs text-zinc-400">
            Adjust your filters or search query to view transactions.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl bg-[#AB9FF2] text-xs font-semibold text-[#131316]"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {filtered.map((tx) => {
            const isCredit = tx.direction === 'credit';
            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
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
                    <p className="text-sm font-semibold text-white truncate">
                      {tx.merchant}
                    </p>
                    <p className="text-xs text-zinc-400 truncate">
                      <span>{accountNames[tx.accountId] || tx.accountId}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{formatDateShort(tx.date)}</span>
                      {tx.note && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="italic text-zinc-300">{tx.note}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 tabular-nums max-w-[140px] sm:max-w-none">
                  <p
                    className={`font-mono text-sm font-semibold ${
                      isCredit ? 'text-emerald-400' : 'text-white'
                    }`}
                  >
                    {isCredit ? `+${formatCurrency(tx.amount)}` : `-${formatCurrency(tx.amount)}`}
                  </p>
                  <p
                    className={`text-[11px] truncate ${
                      tx.status === 'Pending' ? 'text-amber-400' : 'text-zinc-500'
                    }`}
                  >
                    {tx.status} · {tx.reference}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
