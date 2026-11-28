import { Transaction } from '../types/bank';

export function formatCurrency(amount: number, showSign = false): string {
  const absValue = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absValue);

  if (amount < 0) {
    return `-${formatted}`;
  }
  if (showSign && amount > 0) {
    return `+${formatted}`;
  }
  return formatted;
}

export function formatCompactCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount);
}

export function formatDateShort(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function maskAccountNumber(accountNumber: string): string {
  const last4 = accountNumber.slice(-4);
  return `•••• ${last4}`;
}

export function generateReference(prefix = 'ALD'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

export function exportTransactionsToCsv(
  transactions: Transaction[],
  accountNames: Record<string, string>
): void {
  const headers = [
    'Date',
    'Reference',
    'Account',
    'Merchant',
    'Description',
    'Category',
    'Status',
    'Direction',
    'Amount (USD)',
    'Note',
  ];

  const escapeCell = (value: string): string => {
    const clean = value.replace(/"/g, '""');
    return `"${clean}"`;
  };

  const rows = transactions.map((tx) => {
    const signedAmount =
      tx.direction === 'credit' ? tx.amount.toFixed(2) : (-tx.amount).toFixed(2);
    return [
      escapeCell(formatDateShort(tx.date)),
      escapeCell(tx.reference),
      escapeCell(accountNames[tx.accountId] || tx.accountId),
      escapeCell(tx.merchant),
      escapeCell(tx.description),
      escapeCell(tx.category),
      escapeCell(tx.status),
      escapeCell(tx.direction === 'credit' ? 'Credit' : 'Debit'),
      signedAmount,
      escapeCell(tx.note || ''),
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `account-statement-${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
