import { ipcRenderer } from 'electron';
import { IPC } from '../shared/types';

/** Typed wrapper around ipcRenderer.invoke for all our IPC channels. */
export const api = {
  // Accounts
  listAccounts: () => ipcRenderer.invoke(IPC.ACCOUNTS_LIST),
  getAccount: (id: string) => ipcRenderer.invoke(IPC.ACCOUNTS_GET, id),
  createAccount: (data: any) => ipcRenderer.invoke(IPC.ACCOUNTS_CREATE, data),
  updateAccount: (id: string, data: any) => ipcRenderer.invoke(IPC.ACCOUNTS_UPDATE, id, data),
  deleteAccount: (id: string) => ipcRenderer.invoke(IPC.ACCOUNTS_DELETE, id),

  // Assets
  listAssets: () => ipcRenderer.invoke(IPC.ASSETS_LIST),
  getAsset: (id: string) => ipcRenderer.invoke(IPC.ASSETS_GET, id),
  createAsset: (data: any) => ipcRenderer.invoke(IPC.ASSETS_CREATE, data),
  updateAsset: (id: string, data: any) => ipcRenderer.invoke(IPC.ASSETS_UPDATE, id, data),
  deleteAsset: (id: string) => ipcRenderer.invoke(IPC.ASSETS_DELETE, id),

  // Holdings
  listHoldings: () => ipcRenderer.invoke(IPC.HOLDINGS_LIST),
  holdingsByAccount: (accountId: string) => ipcRenderer.invoke(IPC.HOLDINGS_BY_ACCOUNT, accountId),
  upsertHolding: (data: any) => ipcRenderer.invoke(IPC.HOLDINGS_UPSERT, data),
  deleteHolding: (id: string) => ipcRenderer.invoke(IPC.HOLDINGS_DELETE, id),

  // Transactions
  listTransactions: (filters?: any) => ipcRenderer.invoke(IPC.TRANSACTIONS_LIST, filters),
  createTransaction: (data: any) => ipcRenderer.invoke(IPC.TRANSACTIONS_CREATE, data),
  deleteTransaction: (id: string) => ipcRenderer.invoke(IPC.TRANSACTIONS_DELETE, id),

  // Import
  importCsv: (opts: any) => ipcRenderer.invoke(IPC.IMPORT_CSV, opts),
  importPdf: (filePath: string) => ipcRenderer.invoke(IPC.IMPORT_PDF, filePath),
  parseNumber: (raw: string) => ipcRenderer.invoke(IPC.IMPORT_PARSE_NUMBER, raw),

  // Mappings
  listMappings: () => ipcRenderer.invoke(IPC.MAPPINGS_LIST),
  createMapping: (data: any) => ipcRenderer.invoke(IPC.MAPPINGS_CREATE, data),
  deleteMapping: (id: string) => ipcRenderer.invoke(IPC.MAPPINGS_DELETE, id),

  // Dialog
  openFileDialog: (filters?: any) => ipcRenderer.invoke(IPC.DIALOG_OPEN_FILE, filters),

  // Dashboard
  getDashboardSummary: () => ipcRenderer.invoke(IPC.DASHBOARD_SUMMARY),
};
