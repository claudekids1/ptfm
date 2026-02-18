// ── Asset Categories ──
export type AssetCategory =
  | 'cash'
  | 'stock'
  | 'bond'
  | 'stock_etf'
  | 'bond_etf'
  | 'mutual_fund'
  | 'crypto'
  | 'commodity'
  | 'real_estate'
  | 'option'
  | 'other';

export const ASSET_CATEGORY_LABELS: Record<AssetCategory, string> = {
  cash: 'Cash / Currency',
  stock: 'Stock',
  bond: 'Bond',
  stock_etf: 'Stock ETF',
  bond_etf: 'Bond ETF',
  mutual_fund: 'Mutual Fund',
  crypto: 'Cryptocurrency',
  commodity: 'Commodity',
  real_estate: 'Real Estate',
  option: 'Option / Derivative',
  other: 'Other',
};

// ── Risk Classes ──
export type RiskClass = 1 | 2 | 3 | 4 | 5 | 6 | 7;

// ── Account (bank, broker, crypto exchange, etc.) ──
export interface Account {
  id: string;
  name: string;
  institution: string;
  account_type: 'bank' | 'broker' | 'crypto_exchange' | 'other';
  currency: string;        // default currency for this account
  notes: string;
  created_at: string;
  updated_at: string;
}

// ── Asset definition (the underlying security / instrument) ──
export interface Asset {
  id: string;
  name: string;
  isin: string;            // International Securities Identification Number
  symbol: string;          // ticker / symbol
  category: AssetCategory;
  currency: string;        // asset's native currency
  sector: string;
  industry: string;
  region: string;
  risk_class: RiskClass | null;
  rating: string;          // e.g. "AAA", "BB+", etc.
  notes: string;
  created_at: string;
  updated_at: string;
}

// ── Holding (position of an asset inside an account) ──
export interface Holding {
  id: string;
  account_id: string;
  asset_id: string;
  quantity: number;
  cost_basis: number;      // total cost in asset currency
  current_price: number;
  current_value: number;
  last_updated: string;
  notes: string;
  // joined
  account_name?: string;
  asset_name?: string;
  asset_category?: AssetCategory;
  asset_currency?: string;
}

// ── Transaction (buy / sell / dividend / deposit / withdrawal / fee) ──
export type TransactionType =
  | 'buy'
  | 'sell'
  | 'dividend'
  | 'interest'
  | 'deposit'
  | 'withdrawal'
  | 'fee'
  | 'transfer';

export interface Transaction {
  id: string;
  account_id: string;
  asset_id: string | null;
  type: TransactionType;
  date: string;            // ISO date
  quantity: number;
  price: number;
  amount: number;          // total = quantity * price (+ fees)
  fee: number;
  currency: string;
  notes: string;
  created_at: string;
}

// ── Import mapping ──
export interface ImportMapping {
  id: string;
  name: string;            // user-friendly label for this mapping
  account_id: string;
  file_type: 'csv' | 'pdf';
  delimiter: string;
  decimal_separator: '.' | ',';
  thousand_separator: ',' | '.' | ' ' | '';
  date_format: string;
  column_mapping: Record<string, string>;  // our field → csv column name
  skip_rows: number;
  created_at: string;
}

// ── IPC channel names ──
export const IPC = {
  // Accounts
  ACCOUNTS_LIST: 'accounts:list',
  ACCOUNTS_GET: 'accounts:get',
  ACCOUNTS_CREATE: 'accounts:create',
  ACCOUNTS_UPDATE: 'accounts:update',
  ACCOUNTS_DELETE: 'accounts:delete',
  // Assets
  ASSETS_LIST: 'assets:list',
  ASSETS_GET: 'assets:get',
  ASSETS_CREATE: 'assets:create',
  ASSETS_UPDATE: 'assets:update',
  ASSETS_DELETE: 'assets:delete',
  // Holdings
  HOLDINGS_LIST: 'holdings:list',
  HOLDINGS_BY_ACCOUNT: 'holdings:byAccount',
  HOLDINGS_UPSERT: 'holdings:upsert',
  HOLDINGS_DELETE: 'holdings:delete',
  // Transactions
  TRANSACTIONS_LIST: 'transactions:list',
  TRANSACTIONS_CREATE: 'transactions:create',
  TRANSACTIONS_DELETE: 'transactions:delete',
  // Import
  IMPORT_CSV: 'import:csv',
  IMPORT_PDF: 'import:pdf',
  IMPORT_PARSE_NUMBER: 'import:parseNumber',
  // Mappings
  MAPPINGS_LIST: 'mappings:list',
  MAPPINGS_CREATE: 'mappings:create',
  MAPPINGS_DELETE: 'mappings:delete',
  // Dialog
  DIALOG_OPEN_FILE: 'dialog:openFile',
  // Dashboard
  DASHBOARD_SUMMARY: 'dashboard:summary',
} as const;
