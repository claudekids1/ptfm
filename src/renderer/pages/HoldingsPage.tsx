import React, { useState } from 'react';
import { api } from '../preload';
import { useData } from '../hooks/useData';
import { Holding, Account, Asset } from '../../shared/types';
import { formatCurrency, formatNumber, categoryLabel, gainClass } from '../helpers';

export default function HoldingsPage() {
  const { data: holdings, reload } = useData<Holding[]>(() => api.listHoldings());
  const { data: accounts } = useData<Account[]>(() => api.listAccounts());
  const { data: assets } = useData<Asset[]>(() => api.listAssets());
  const [editing, setEditing] = useState<Partial<Holding> | null>(null);
  const [isNew, setIsNew] = useState(false);

  const openNew = () => {
    setEditing({ account_id: '', asset_id: '', quantity: 0, cost_basis: 0, current_price: 0, current_value: 0, notes: '' });
    setIsNew(true);
  };
  const close = () => setEditing(null);

  const save = async () => {
    if (!editing?.account_id || !editing?.asset_id) return;
    const val = editing.current_value ?? (editing.quantity || 0) * (editing.current_price || 0);
    await api.upsertHolding({ ...editing, current_value: val });
    close();
    reload();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this holding?')) return;
    await api.deleteHolding(id);
    reload();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Holdings</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Add Holding</button>
      </div>

      {(!holdings || holdings.length === 0) ? (
        <div className="empty-state">
          <p>No holdings yet. Add positions to see your portfolio here.</p>
          <button className="btn btn-primary" onClick={openNew}>+ Add Holding</button>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Category</th>
                  <th>Account</th>
                  <th className="text-right">Quantity</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Value</th>
                  <th className="text-right">Cost Basis</th>
                  <th className="text-right">Gain/Loss</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const gain = h.current_value - h.cost_basis;
                  const gainPct = h.cost_basis > 0 ? (gain / h.cost_basis) * 100 : 0;
                  return (
                    <tr key={h.id}>
                      <td><strong>{h.asset_name}</strong></td>
                      <td><span className={`badge badge-${h.asset_category}`}>{categoryLabel(h.asset_category!)}</span></td>
                      <td>{h.account_name}</td>
                      <td className="text-right">{formatNumber(h.quantity, 4)}</td>
                      <td className="text-right">{formatCurrency(h.current_price, h.asset_currency)}</td>
                      <td className="text-right"><strong>{formatCurrency(h.current_value, h.asset_currency)}</strong></td>
                      <td className="text-right">{formatCurrency(h.cost_basis, h.asset_currency)}</td>
                      <td className={`text-right ${gainClass(gain)}`} style={{ fontWeight: 600 }}>
                        {formatCurrency(gain, h.asset_currency)} ({gainPct >= 0 ? '+' : ''}{gainPct.toFixed(1)}%)
                      </td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => remove(h.id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">{isNew ? 'New Holding' : 'Edit Holding'}</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Account</label>
                <select value={editing.account_id || ''} onChange={(e) => setEditing({ ...editing, account_id: e.target.value })}>
                  <option value="">-- Select --</option>
                  {(accounts || []).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Asset</label>
                <select value={editing.asset_id || ''} onChange={(e) => setEditing({ ...editing, asset_id: e.target.value })}>
                  <option value="">-- Select --</option>
                  {(assets || []).map((a) => <option key={a.id} value={a.id}>{a.name} ({a.symbol})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" step="any" value={editing.quantity || ''} onChange={(e) => setEditing({ ...editing, quantity: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>Current Price</label>
                <input type="number" step="any" value={editing.current_price || ''} onChange={(e) => setEditing({ ...editing, current_price: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>Current Value</label>
                <input type="number" step="any" value={editing.current_value || ''} onChange={(e) => setEditing({ ...editing, current_value: parseFloat(e.target.value) || 0 })} placeholder="Auto-calculated if left 0" />
              </div>
              <div className="form-group">
                <label>Cost Basis</label>
                <input type="number" step="any" value={editing.cost_basis || ''} onChange={(e) => setEditing({ ...editing, cost_basis: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="form-group full-width">
                <label>Notes</label>
                <textarea value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={close}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>{isNew ? 'Create' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
