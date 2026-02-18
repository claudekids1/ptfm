import React, { useState } from 'react';
import { api } from '../preload';
import { useData } from '../hooks/useData';
import { Account } from '../../shared/types';

const ACCOUNT_TYPES = [
  { value: 'bank', label: 'Bank' },
  { value: 'broker', label: 'Broker' },
  { value: 'crypto_exchange', label: 'Crypto Exchange' },
  { value: 'other', label: 'Other' },
];

const EMPTY: Partial<Account> = {
  name: '', institution: '', account_type: 'broker', currency: 'EUR', notes: '',
};

export default function AccountsPage() {
  const { data: accounts, reload } = useData<Account[]>(() => api.listAccounts());
  const [editing, setEditing] = useState<Partial<Account> | null>(null);
  const [isNew, setIsNew] = useState(false);

  const openNew = () => { setEditing({ ...EMPTY }); setIsNew(true); };
  const openEdit = (a: Account) => { setEditing({ ...a }); setIsNew(false); };
  const close = () => setEditing(null);

  const save = async () => {
    if (!editing?.name) return;
    if (isNew) {
      await api.createAccount(editing);
    } else {
      await api.updateAccount(editing.id!, editing);
    }
    close();
    reload();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this account and all its holdings?')) return;
    await api.deleteAccount(id);
    reload();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Accounts</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Add Account</button>
      </div>

      {(!accounts || accounts.length === 0) ? (
        <div className="empty-state">
          <p>No accounts yet. Add your bank, broker, or crypto exchange accounts to get started.</p>
          <button className="btn btn-primary" onClick={openNew}>+ Add Account</button>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Institution</th>
                  <th>Type</th>
                  <th>Currency</th>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.name}</strong></td>
                    <td>{a.institution}</td>
                    <td>{ACCOUNT_TYPES.find(t => t.value === a.account_type)?.label || a.account_type}</td>
                    <td>{a.currency}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{a.notes}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn btn-sm" onClick={() => openEdit(a)}>Edit</button>
                      {' '}
                      <button className="btn btn-sm btn-danger" onClick={() => remove(a.id)}>Delete</button>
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
            <div className="modal-title">{isNew ? 'New Account' : 'Edit Account'}</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Account Name</label>
                <input
                  value={editing.name || ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. My Brokerage"
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Institution</label>
                <input
                  value={editing.institution || ''}
                  onChange={(e) => setEditing({ ...editing, institution: e.target.value })}
                  placeholder="e.g. Interactive Brokers"
                />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={editing.account_type || 'broker'}
                  onChange={(e) => setEditing({ ...editing, account_type: e.target.value as Account['account_type'] })}
                >
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Default Currency</label>
                <input
                  value={editing.currency || ''}
                  onChange={(e) => setEditing({ ...editing, currency: e.target.value.toUpperCase() })}
                  placeholder="EUR"
                  maxLength={3}
                />
              </div>
              <div className="form-group full-width">
                <label>Notes</label>
                <textarea
                  value={editing.notes || ''}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={close}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>
                {isNew ? 'Create' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
