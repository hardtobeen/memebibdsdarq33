export type NavSection =
  | 'overview'
  | 'accounts'
  | 'transfers'
  | 'cards'
  | 'transactions'
  | 'vaults';

export type AccountType = 'checking' | 'savings' | 'treasury';

export interface BankAccount {
  id: string;
  name: string;
  type: AccountType;
  accountNumber: string;
  routingNumber: string;
  iban: string;
  balance: number;
  availableBalance: number;
  apy: number;
  dailyLimit: number;
  status: 'Active' | 'Restricted';
}

export type TransactionDirection = 'credit' | 'debit';
export type TransactionStatus = 'Posted' | 'Pending' | 'Declined';
export type TransactionCategory =
  | 'Payroll & Income'
  | 'Housing & Utilities'
  | 'Dining & Groceries'
  | 'Software & Cloud'
  | 'Travel & Transit'
  | 'Internal Transfer'
  | 'Investments'
  | 'Wire & ACH';

export interface Transaction {
  id: string;
  reference: string;
  accountId: string;
  merchant: string;
  description: string;
  category: TransactionCategory;
  direction: TransactionDirection;
  amount: number;
  status: TransactionStatus;
  date: string; // ISO string
  cardLast4?: string;
  note?: string;
}

export interface BankCard {
  id: string;
  accountId: string;
  label: string;
  holderName: string;
  type: 'Physical Debit' | 'Virtual Debit' | 'Private Credit';
  network: 'Visa' | 'Mastercard';
  last4: string;
  fullNumber: string;
  expiry: string;
  cvv: string;
  frozen: boolean;
  monthlyLimit: number;
  spentThisMonth: number;
  onlinePayments: boolean;
  internationalUse: boolean;
  contactless: boolean;
  finish: 'obsidian' | 'emerald' | 'titanium';
}

export interface SavingsVault {
  id: string;
  name: string;
  purpose: string;
  currentAmount: number;
  targetAmount: number;
  apy: number;
  targetDate: string;
}

export interface Recipient {
  id: string;
  name: string;
  bankName: string;
  accountEnding: string;
  routingNumber: string;
  type: 'Individual' | 'Business' | 'External Account';
}

export interface ScheduledBill {
  id: string;
  payee: string;
  category: TransactionCategory;
  amount: number;
  dueDate: string;
  autopay: boolean;
  accountId: string;
  frequency: 'Monthly' | 'Quarterly' | 'One-Time';
  paidThisCycle: boolean;
}

export interface BankState {
  accounts: BankAccount[];
  transactions: Transaction[];
  cards: BankCard[];
  vaults: SavingsVault[];
  recipients: Recipient[];
  bills: ScheduledBill[];
}
