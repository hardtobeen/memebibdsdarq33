import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  ScanLine,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { INITIAL_BANK_STATE, USER_PROFILE } from './data/initialBankData';
import {
  BankCard,
  BankState,
  Recipient,
  SavingsVault,
  ScheduledBill,
  Transaction,
} from './types/bank';
import { formatCurrency, generateReference, maskAccountNumber } from './utils/formatters';
import { MobileNavDock, WalletTab } from './components/MobileNavDock';
import { HomeView } from './components/HomeView';
import { CardsView } from './components/CardsView';
import { TransfersView } from './components/TransfersView';
import { TransactionsView } from './components/TransactionsView';
import { ExploreView } from './components/ExploreView';
import { CreationSplash } from './components/CreationSplash';
import {
  DepositModal,
  QuickTransferModal,
  ReceiveModal,
  TransactionDrawer,
} from './components/Modals';

const STORAGE_KEY = 'alder_bank_state_v1';

function loadInitialState(): BankState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BANK_STATE;
    const parsed = JSON.parse(raw) as BankState;
    if (Array.isArray(parsed.accounts) && Array.isArray(parsed.transactions)) {
      return parsed;
    }
    return INITIAL_BANK_STATE;
  } catch {
    return INITIAL_BANK_STATE;
  }
}

export default function App() {
  const [bankState, setBankState] = useState<BankState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<WalletTab>('home');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [splashOpen, setSplashOpen] = useState(true);

  const [receiveOpen, setReceiveOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferDefaultRecipient, setTransferDefaultRecipient] = useState<string | undefined>(
    undefined
  );
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [elonNotifOpen, setElonNotifOpen] = useState(false);
  const [elonAvatarFailed, setElonAvatarFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bankState));
    } catch {
      // Ignore storage quota errors
    }
  }, [bankState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSplashOpen(false);
        setReceiveOpen(false);
        setDepositOpen(false);
        setTransferOpen(false);
        setSelectedTxId(null);
        setAccountMenuOpen(false);
        setElonNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (splashOpen) {
      setElonNotifOpen(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setElonNotifOpen(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [splashOpen]);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const handleDeposit = (accountId: string, amount: number, source: string) => {
    const ref = generateReference('DEP');
    const nowIso = new Date().toISOString();

    setBankState((prev) => {
      const targetAcc = prev.accounts.find((a) => a.id === accountId);
      if (!targetAcc) return prev;

      const updatedAccounts = prev.accounts.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              balance: Number((acc.balance + amount).toFixed(2)),
              availableBalance: Number((acc.availableBalance + amount).toFixed(2)),
            }
          : acc
      );

      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        reference: ref,
        accountId,
        merchant: source,
        description: `Funds credited to ${targetAcc.name}`,
        category: 'Wire & ACH',
        direction: 'credit',
        amount,
        status: 'Posted',
        date: nowIso,
      };

      return {
        ...prev,
        accounts: updatedAccounts,
        transactions: [newTx, ...prev.transactions],
      };
    });

    notify(`Deposited ${formatCurrency(amount)} (${ref})`);
  };

  const handleExecuteTransfer = (payload: {
    mode: 'internal' | 'external';
    fromAccountId: string;
    toAccountId?: string;
    recipientId?: string;
    amount: number;
    memo: string;
    speed: 'Instant' | 'ACH' | 'Wire';
  }): { ok: boolean; error?: string; reference?: string } => {
    const fromAccount = bankState.accounts.find((a) => a.id === payload.fromAccountId);
    if (!fromAccount) {
      return { ok: false, error: 'Source account not found.' };
    }
    if (payload.amount > fromAccount.availableBalance) {
      return {
        ok: false,
        error: `Insufficient funds in ${fromAccount.name} (${formatCurrency(
          fromAccount.availableBalance
        )} available).`,
      };
    }

    const ref = generateReference('TRF');
    const nowIso = new Date().toISOString();

    if (payload.mode === 'internal') {
      const toAccount = bankState.accounts.find((a) => a.id === payload.toAccountId);
      if (!toAccount || toAccount.id === fromAccount.id) {
        return { ok: false, error: 'Select a valid destination account.' };
      }

      setBankState((prev) => {
        const updatedAccounts = prev.accounts.map((acc) => {
          if (acc.id === fromAccount.id) {
            return {
              ...acc,
              balance: Number((acc.balance - payload.amount).toFixed(2)),
              availableBalance: Number((acc.availableBalance - payload.amount).toFixed(2)),
            };
          }
          if (acc.id === toAccount.id) {
            return {
              ...acc,
              balance: Number((acc.balance + payload.amount).toFixed(2)),
              availableBalance: Number((acc.availableBalance + payload.amount).toFixed(2)),
            };
          }
          return acc;
        });

        const debitTx: Transaction = {
          id: `tx-${Date.now()}-d`,
          reference: ref,
          accountId: fromAccount.id,
          merchant: `Transfer to ${toAccount.name}`,
          description: payload.memo || `Internal transfer to ${toAccount.name}`,
          category: 'Internal Transfer',
          direction: 'debit',
          amount: payload.amount,
          status: 'Posted',
          date: nowIso,
        };

        const creditTx: Transaction = {
          id: `tx-${Date.now()}-c`,
          reference: ref,
          accountId: toAccount.id,
          merchant: `Transfer from ${fromAccount.name}`,
          description: payload.memo || `Internal transfer from ${fromAccount.name}`,
          category: 'Internal Transfer',
          direction: 'credit',
          amount: payload.amount,
          status: 'Posted',
          date: nowIso,
        };

        return {
          ...prev,
          accounts: updatedAccounts,
          transactions: [creditTx, debitTx, ...prev.transactions],
        };
      });

      notify(`Transferred ${formatCurrency(payload.amount)} to ${toAccount.name}`);
      return { ok: true, reference: ref };
    }

    const recipient = bankState.recipients.find((r) => r.id === payload.recipientId);
    if (!recipient) {
      return { ok: false, error: 'Select a recipient.' };
    }

    setBankState((prev) => {
      const updatedAccounts = prev.accounts.map((acc) =>
        acc.id === fromAccount.id
          ? {
              ...acc,
              balance: Number((acc.balance - payload.amount).toFixed(2)),
              availableBalance: Number((acc.availableBalance - payload.amount).toFixed(2)),
            }
          : acc
      );

      const tx: Transaction = {
        id: `tx-${Date.now()}`,
        reference: ref,
        accountId: fromAccount.id,
        merchant: recipient.name,
        description:
          payload.memo || `${payload.speed} Transfer to ${recipient.bankName} (···${recipient.accountEnding})`,
        category: 'Wire & ACH',
        direction: 'debit',
        amount: payload.amount,
        status: payload.speed === 'Instant' ? 'Posted' : 'Pending',
        date: nowIso,
      };

      return {
        ...prev,
        accounts: updatedAccounts,
        transactions: [tx, ...prev.transactions],
      };
    });

    notify(`Sent ${formatCurrency(payload.amount)} to ${recipient.name}`);
    return { ok: true, reference: ref };
  };

  const handleAddRecipient = (recipient: Omit<Recipient, 'id'>): Recipient => {
    const created: Recipient = {
      ...recipient,
      id: `rec-${Date.now()}`,
    };
    setBankState((prev) => ({
      ...prev,
      recipients: [created, ...prev.recipients],
    }));
    notify(`Saved payee ${created.name}`);
    return created;
  };

  const handlePayBill = (billId: string): { ok: boolean; error?: string } => {
    const bill = bankState.bills.find((b) => b.id === billId);
    if (!bill) return { ok: false, error: 'Bill not found.' };
    const acc = bankState.accounts.find((a) => a.id === bill.accountId);
    if (!acc || acc.availableBalance < bill.amount) {
      notify('Insufficient funds in checking to pay bill');
      return { ok: false, error: 'Insufficient balance.' };
    }

    const ref = generateReference('BIL');
    const nowIso = new Date().toISOString();

    setBankState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === bill.accountId
          ? {
              ...a,
              balance: Number((a.balance - bill.amount).toFixed(2)),
              availableBalance: Number((a.availableBalance - bill.amount).toFixed(2)),
            }
          : a
      ),
      bills: prev.bills.map((b) =>
        b.id === billId ? { ...b, paidThisCycle: true } : b
      ),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: ref,
          accountId: bill.accountId,
          merchant: bill.payee,
          description: `${bill.frequency} Bill Payment`,
          category: bill.category,
          direction: 'debit',
          amount: bill.amount,
          status: 'Posted',
          date: nowIso,
        },
        ...prev.transactions,
      ],
    }));

    notify(`Paid ${bill.payee} (${formatCurrency(bill.amount)})`);
    return { ok: true };
  };

  const handleToggleAutopay = (billId: string) => {
    setBankState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) =>
        b.id === billId ? { ...b, autopay: !b.autopay } : b
      ),
    }));
  };

  const handleAddBill = (bill: Omit<ScheduledBill, 'id' | 'paidThisCycle'>) => {
    const created: ScheduledBill = {
      ...bill,
      id: `bill-${Date.now()}`,
      paidThisCycle: false,
    };
    setBankState((prev) => ({
      ...prev,
      bills: [created, ...prev.bills],
    }));
    notify(`Added scheduled bill for ${created.payee}`);
  };

  const handleToggleCardFreeze = (cardId: string) => {
    setBankState((prev) => {
      const target = prev.cards.find((c) => c.id === cardId);
      if (target) {
        notify(target.frozen ? `${target.label} unfrozen` : `${target.label} frozen`);
      }
      return {
        ...prev,
        cards: prev.cards.map((c) =>
          c.id === cardId ? { ...c, frozen: !c.frozen } : c
        ),
      };
    });
  };

  const handleUpdateCardLimit = (cardId: string, limit: number) => {
    setBankState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId ? { ...c, monthlyLimit: limit } : c
      ),
    }));
  };

  const handleToggleCardChannel = (
    cardId: string,
    channel: 'onlinePayments' | 'internationalUse' | 'contactless'
  ) => {
    setBankState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId ? { ...c, [channel]: !c[channel] } : c
      ),
    }));
  };

  const handleIssueVirtualCard = (payload: {
    label: string;
    accountId: string;
    monthlyLimit: number;
  }) => {
    const rand4 = String(Math.floor(1000 + Math.random() * 9000));
    const randCvv = String(Math.floor(100 + Math.random() * 900));
    const created: BankCard = {
      id: `card-${Date.now()}`,
      accountId: payload.accountId,
      label: payload.label,
      holderName: 'INDIANUSER',
      type: 'Virtual Debit',
      network: 'Visa',
      last4: rand4,
      fullNumber: `4532 6019 4412 ${rand4}`,
      expiry: '11/29',
      cvv: randCvv,
      frozen: false,
      monthlyLimit: payload.monthlyLimit,
      spentThisMonth: 0,
      onlinePayments: true,
      internationalUse: false,
      contactless: false,
      finish: 'obsidian',
    };
    setBankState((prev) => ({
      ...prev,
      cards: [...prev.cards, created],
    }));
    notify(`Issued virtual card •••• ${rand4}`);
  };

  const handleMoveVaultFunds = (
    vaultId: string,
    direction: 'deposit' | 'withdraw',
    amount: number
  ): { ok: boolean; error?: string } => {
    const checking = bankState.accounts.find((a) => a.type === 'checking');
    const vault = bankState.vaults.find((v) => v.id === vaultId);
    if (!checking || !vault) {
      return { ok: false, error: 'Account or vault not found.' };
    }

    if (direction === 'deposit' && amount > checking.availableBalance) {
      return {
        ok: false,
        error: `Insufficient funds in Premier Checking (${formatCurrency(checking.availableBalance)} available).`,
      };
    }

    if (direction === 'withdraw' && amount > vault.currentAmount) {
      return {
        ok: false,
        error: `Cannot withdraw more than ${formatCurrency(vault.currentAmount)} from this vault.`,
      };
    }

    const ref = generateReference('VLT');
    const nowIso = new Date().toISOString();

    setBankState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) => {
        if (acc.id !== checking.id) return acc;
        const delta = direction === 'deposit' ? -amount : amount;
        return {
          ...acc,
          balance: Number((acc.balance + delta).toFixed(2)),
          availableBalance: Number((acc.availableBalance + delta).toFixed(2)),
        };
      }),
      vaults: prev.vaults.map((v) => {
        if (v.id !== vaultId) return v;
        const delta = direction === 'deposit' ? amount : -amount;
        return {
          ...v,
          currentAmount: Number((v.currentAmount + delta).toFixed(2)),
        };
      }),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: ref,
          accountId: checking.id,
          merchant: `Vault: ${vault.name}`,
          description:
            direction === 'deposit'
              ? `Allocation from Premier Checking to ${vault.name}`
              : `Withdrawal from ${vault.name} to Premier Checking`,
          category: 'Internal Transfer',
          direction: direction === 'deposit' ? 'debit' : 'credit',
          amount,
          status: 'Posted',
          date: nowIso,
        },
        ...prev.transactions,
      ],
    }));

    notify(
      direction === 'deposit'
        ? `Added ${formatCurrency(amount)} to ${vault.name}`
        : `Withdrew ${formatCurrency(amount)} from ${vault.name}`
    );
    return { ok: true };
  };

  const handleCreateVault = (vault: Omit<SavingsVault, 'id' | 'currentAmount'>) => {
    const created: SavingsVault = {
      ...vault,
      id: `vault-${Date.now()}`,
      currentAmount: 0,
    };
    setBankState((prev) => ({
      ...prev,
      vaults: [...prev.vaults, created],
    }));
    notify(`Created savings vault "${created.name}"`);
  };

  const handleSaveTransactionNote = (txId: string, note: string) => {
    setBankState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId ? { ...t, note } : t
      ),
    }));
  };

  const handleResetDemoData = () => {
    setBankState(INITIAL_BANK_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setAccountMenuOpen(false);
    notify('Demo ledger restored');
  };

  const activeAccountObj =
    selectedAccountId === 'all'
      ? null
      : bankState.accounts.find((a) => a.id === selectedAccountId) || null;

  const selectedTransaction =
    bankState.transactions.find((t) => t.id === selectedTxId) || null;
  const selectedTxAccountName =
    bankState.accounts.find((a) => a.id === selectedTransaction?.accountId)?.name ||
    'Account';

  return (
    <div className="min-h-[100dvh] bg-[#131316] text-zinc-100 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:pb-24">
      {/* Compact Phantom-Inspired Top Bar */}
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-[#131316]/90 backdrop-blur-md border-b border-white/5">
        <div className="mx-auto max-w-7xl h-12 sm:h-14 px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-4">
          {/* Left: Avatar + Account Switcher */}
          <div className="relative min-w-0">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 min-h-[44px] rounded-full py-1 pr-2 text-left hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AB9FF2]"
            >
              {!avatarFailed ? (
                <img
                  src={USER_PROFILE.avatarUrl}
                  alt={USER_PROFILE.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover border border-white/15 shrink-0"
                />
              ) : (
                <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#AB9FF2] text-xs font-bold text-[#131316] shrink-0">
                  IU
                </span>
              )}

              <div className="min-w-0">
                <p className="text-[11px] text-zinc-400 leading-none truncate">
                  @indianuser
                </p>
                <div className="mt-0.5 flex items-center gap-1">
                  <span className="font-display text-sm font-semibold text-white whitespace-nowrap truncate max-w-[150px] sm:max-w-none">
                    {activeAccountObj ? activeAccountObj.name : 'Main Wallet'}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                </div>
              </div>
            </button>

            {accountMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setAccountMenuOpen(false)}
                />
                <div className="absolute left-0 mt-2 z-20 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border border-white/10 bg-[#1E1E22] p-2 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAccountId('all');
                      setAccountMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                      selectedAccountId === 'all'
                        ? 'bg-[#AB9FF2]/15 text-[#AB9FF2] font-semibold'
                        : 'text-zinc-200 hover:bg-white/5'
                    }`}
                  >
                    <span>Main Wallet (All Accounts)</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(
                        bankState.accounts.reduce((s, a) => s + a.balance, 0)
                      )}
                    </span>
                  </button>

                  {bankState.accounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setSelectedAccountId(acc.id);
                        setAccountMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                        selectedAccountId === acc.id
                          ? 'bg-[#AB9FF2]/15 text-[#AB9FF2] font-semibold'
                          : 'text-zinc-200 hover:bg-white/5'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate">{acc.name}</p>
                        <p className="text-[10px] text-zinc-500 font-mono">
                          {maskAccountNumber(acc.accountNumber)}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums shrink-0">
                        {formatCurrency(acc.balance)}
                      </span>
                    </button>
                  ))}

                  <div className="mt-1 pt-1 border-t border-white/10 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setSplashOpen(true);
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-zinc-300 hover:bg-white/5 hover:text-white"
                    >
                      <span>View Opening Artwork</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDemoData}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-zinc-400 hover:bg-white/5 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Demo Ledger</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right: Scan/QR + Search icons matching screenshots */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setReceiveOpen(true)}
              aria-label="Receive and account details"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
            >
              <ScanLine className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('explore')}
              aria-label="Search payees and tools"
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                activeTab === 'explore'
                  ? 'bg-[#AB9FF2]/15 text-[#AB9FF2]'
                  : 'text-zinc-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Search className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        {activeTab === 'home' && (
          <HomeView
            accounts={bankState.accounts}
            selectedAccountId={selectedAccountId}
            transactions={bankState.transactions}
            vaults={bankState.vaults}
            onOpenReceive={() => setReceiveOpen(true)}
            onOpenSend={() => {
              setTransferDefaultRecipient(undefined);
              setTransferOpen(true);
            }}
            onOpenDeposit={() => setDepositOpen(true)}
            onNavigateTab={setActiveTab}
            onSelectAccount={setSelectedAccountId}
            onSelectTransaction={(tx) => setSelectedTxId(tx.id)}
          />
        )}

        {activeTab === 'cards' && (
          <CardsView
            cards={bankState.cards}
            accounts={bankState.accounts}
            vaults={bankState.vaults}
            onToggleFreeze={handleToggleCardFreeze}
            onUpdateLimit={handleUpdateCardLimit}
            onToggleChannel={handleToggleCardChannel}
            onIssueVirtualCard={handleIssueVirtualCard}
            onMoveVaultFunds={handleMoveVaultFunds}
            onCreateVault={handleCreateVault}
          />
        )}

        {activeTab === 'transfer' && (
          <TransfersView
            accounts={bankState.accounts}
            recipients={bankState.recipients}
            bills={bankState.bills}
            onExecuteTransfer={handleExecuteTransfer}
            onAddRecipient={handleAddRecipient}
            onPayBill={handlePayBill}
            onToggleAutopay={handleToggleAutopay}
            onAddBill={handleAddBill}
          />
        )}

        {activeTab === 'activity' && (
          <TransactionsView
            transactions={bankState.transactions}
            accounts={bankState.accounts}
            onSelectTransaction={(tx) => setSelectedTxId(tx.id)}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreView
            accounts={bankState.accounts}
            recipients={bankState.recipients}
            bills={bankState.bills}
            vaults={bankState.vaults}
            onQuickSendToRecipient={(recId) => {
              setTransferDefaultRecipient(recId);
              setTransferOpen(true);
            }}
            onPayBill={handlePayBill}
            onNavigateTab={setActiveTab}
          />
        )}
      </main>

      {/* 5-Icon Bottom Dock matching screenshots */}
      <MobileNavDock activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Modals & Receipt Drawer */}
      <ReceiveModal
        open={receiveOpen}
        accounts={bankState.accounts}
        onClose={() => setReceiveOpen(false)}
      />

      <DepositModal
        open={depositOpen}
        accounts={bankState.accounts}
        onClose={() => setDepositOpen(false)}
        onDeposit={handleDeposit}
      />

      <QuickTransferModal
        open={transferOpen}
        accounts={bankState.accounts}
        recipients={bankState.recipients}
        defaultRecipientId={transferDefaultRecipient}
        onClose={() => setTransferOpen(false)}
        onExecuteTransfer={handleExecuteTransfer}
      />

      <TransactionDrawer
        transaction={selectedTransaction}
        accountName={selectedTxAccountName}
        onClose={() => setSelectedTxId(null)}
        onSaveNote={handleSaveTransactionNote}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-20 right-4 left-4 sm:left-auto z-50 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#232329] px-4 py-3 text-xs font-medium text-white shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <AnimatePresence>
        {elonNotifOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-md rounded-2xl border border-white/15 bg-[#232329]/95 backdrop-blur-md p-3.5 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              {!elonAvatarFailed ? (
                <img
                  src="/assets/aistudio/images_dc35999e.jpg"
                  alt="Elon Musk"
                  referrerPolicy="no-referrer"
                  onError={() => setElonAvatarFailed(true)}
                  className="h-10 w-10 shrink-0 rounded-full object-cover border border-white/15"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#AB9FF2] text-xs font-bold text-[#131316]">
                  EM
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white truncate">
                    Elon Musk <span className="font-normal text-zinc-400">@elonmusk</span>
                  </p>
                  <span className="text-[11px] text-zinc-400 shrink-0">now</span>
                </div>
                <p className="mt-0.5 text-sm text-zinc-100">
                  yo pull up
                </p>
              </div>
              <button
                type="button"
                onClick={() => setElonNotifOpen(false)}
                aria-label="Dismiss notification"
                className="flex h-11 w-11 -mr-1.5 -mt-1.5 shrink-0 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CreationSplash open={splashOpen} onEnter={() => setSplashOpen(false)} />
    </div>
  );
}
