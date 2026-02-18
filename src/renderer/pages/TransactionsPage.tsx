import React, { useState } from 'react';
import { api } from '../preload';
import { useData } from '../hooks/useData';
import { Account, Asset, TransactionType } from '../../shared/types';
import { formatCurrency, formatNumber } from '../helpers';

interface Tx {
  id: string;
  account_id: string;
  asset_id: string | null;
  type: TransactionType;
  date: string;
  quantity: number;
  price: number;
  amount: number;
  fee: number;
  currency: string;
  notes: string;
  account_name: string;
  asset_name: string | null;
}

const TX_TYPES: { value: TransactionType; label: string }[] = [
  { value: 'buy', label: 'Buy' },
  { value: 'sell', label: 'Sell' },
  { value: 'dividend', label: 'Dividend' },
  { value: 'interest', label: 'Interest' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdrawal', label: 'Withdrawal' },
  { value: 'fee', label: 'Fee' },
  { value: 'transfer', label: 'Transfer' },
];

export default function TransactionsPage() {
  const { data: transactions, reload } = useData<Tx[]>(() => api.listTransactions());
  const { data: accounts } = useData<Account[]>(() => api.listAccounts());
  const { data: assets } = useData<Asset[]>(() => api.listAssets());
  const [editing, setEditing] = useState<Partial<Tx> | null>(null);

  const openNew = () => {
    setEditing({
      account_id: '', asset_id: '', type: 'buy',
      date: new Date().toISOString().slice(0, 10),
      quantity: 0, price: 0, amount: 0, fee: 0, currency: 'EUR', notes: '',
    });
  };
  const close = () => setEditing(null);

  const save = async () => {
    if (!editing?.account_id || !editing?.type) return;
    await api.createTransaction(editing);
    close();
    reload();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this transaction?')) return;
    await api.deleteTransaction(id);
    reload();
  };

  const typeColor = (t: TransactionType) => {
    if (t === 'buy' || t === 'deposit') return 'var(--green)';
    if (t === 'sell' || t === 'withdrawal') return 'var(--red)';
    if (t === 'dividend' || t === 'interest') return 'var(--accent)';
    return 'var(--text-muted)';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Add Transaction</button>
      </div>

      {(!transactions || transactions.length === 0) ? (
        <div className="empty-state">
          <p>No transactions recorded yet.</p>
          <button className="btn btn-primary" onClick={openNew}>+ Add Transaction</button>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Account</th>
                  <th>Asset</th>
                  <th className="text-right">Quantity</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Fee</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.date}</td>
                    <td style={{ color: typeColor(tx.type), fontWeight: 600, textTransform: 'uppercase', fontSize: 11 }}>{tx.type}</td>
                    <td>{tx.account_name}</td>
                    <td>{tx.asset_name || '-'}</td>
                    <td className="text-right">{tx.quantity ? formatNumber(tx.quantity, 4) : '-'}</td>
                    <td className="text-right">{tx.price ? formatCurrency(tx.price, tx.currency) : '-'}</td>
                    <td className="text-right"><strong>{formatCurrency(tx.amount, tx.currency)}</strong></td>
                    <td className="text-right">{tx.fee ? formatCurrency(tx.fee, tx.currency) : '-'}</td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => remove(tx.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">New Transaction</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={editing.date || ''} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={editing.type || 'buy'} onChange={(e) => setEditing({ ...editing, type: e.target.value as TransactionType })}>
                  {TX_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Account</label>
                <select value={editing.account_id || ''} onChange={(e) => setEditing({ ...editing, account_id: e.target.value })}>
                  <option value="">-- Select --</option>
                  {(accounts || []).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Asset (optional)</label>
                <select value={editing.asset_id || ''} onChange={(e) => setEditing({ ...editing, asset_id: e.target.value || null })}>
                  <option value="">-- None --</option>
                  {(assets || []).map((a) => <option key={a.id} value={a.id}>{a.name} ({a.symbol})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" step="any" value={editing.quantity || ''} onChange={(e) => setEditing({ ...editing, quantity: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>Price</label>
                <input type="number" step="any" value={editing.price || ''} onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>Total Amount</label>
                <input type="number" step="any" value={editing.amount || ''} onChange={(e) => setEditing({ ...editing, amount: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>Fee</label>
                <input type="number" step="any" value={editing.fee || ''} onChange={(e) => setEditing({ ...editing, fee: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>Currency</label>
                <input value={editing.currency || ''} onChange={(e) => setEditing({ ...editing, currency: e.target.value.toUpperCase() })} maxLength={3} />
              </div>
              <div className="form-group full-width">
                <label>Notes</label>
                <textarea value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={close}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
