import React, { useState } from 'react';
import { api } from '../preload';
import { useData } from '../hooks/useData';
import { Asset, AssetCategory, ASSET_CATEGORY_LABELS, RiskClass } from '../../shared/types';
import { categoryLabel } from '../helpers';

const CATEGORIES = Object.entries(ASSET_CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

const EMPTY: Partial<Asset> = {
  name: '', isin: '', symbol: '', category: 'stock', currency: 'EUR',
  sector: '', industry: '', region: '', risk_class: null, rating: '', notes: '',
};

export default function AssetsPage() {
  const { data: assets, reload } = useData<Asset[]>(() => api.listAssets());
  const [editing, setEditing] = useState<Partial<Asset> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [filter, setFilter] = useState('');

  const openNew = () => { setEditing({ ...EMPTY }); setIsNew(true); };
  const openEdit = (a: Asset) => { setEditing({ ...a }); setIsNew(false); };
  const close = () => setEditing(null);

  const save = async () => {
    if (!editing?.name) return;
    if (isNew) {
      await api.createAsset(editing);
    } else {
      await api.updateAsset(editing.id!, editing);
    }
    close();
    reload();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this asset? Holdings referencing it will also be removed.')) return;
    await api.deleteAsset(id);
    reload();
  };

  const filtered = (assets || []).filter((a) => {
    const q = filter.toLowerCase();
    return !q || a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q) ||
      a.isin.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Assets</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="form-group"
            style={{ padding: '8px 12px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: 13 }}
            placeholder="Search assets..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button className="btn btn-primary" onClick={openNew}>+ Add Asset</button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No assets found. Define the securities and instruments in your portfolio.</p>
          <button className="btn btn-primary" onClick={openNew}>+ Add Asset</button>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Symbol</th>
                  <th>ISIN</th>
                  <th>Category</th>
                  <th>Currency</th>
                  <th>Sector</th>
                  <th>Risk</th>
                  <th>Rating</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.name}</strong></td>
                    <td>{a.symbol}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{a.isin}</td>
                    <td><span className={`badge badge-${a.category}`}>{categoryLabel(a.category)}</span></td>
                    <td>{a.currency}</td>
                    <td>{a.sector}</td>
                    <td className="text-center">{a.risk_class || '-'}</td>
                    <td>{a.rating || '-'}</td>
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
            <div className="modal-title">{isNew ? 'New Asset' : 'Edit Asset'}</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Name</label>
                <input value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} autoFocus />
              </div>
              <div className="form-group">
                <label>Symbol / Ticker</label>
                <input value={editing.symbol || ''} onChange={(e) => setEditing({ ...editing, symbol: e.target.value.toUpperCase() })} />
              </div>
              <div className="form-group">
                <label>ISIN</label>
                <input value={editing.isin || ''} onChange={(e) => setEditing({ ...editing, isin: e.target.value.toUpperCase() })} />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={editing.category || 'other'} onChange={(e) => setEditing({ ...editing, category: e.target.value as AssetCategory })}>
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Currency</label>
                <input value={editing.currency || ''} onChange={(e) => setEditing({ ...editing, currency: e.target.value.toUpperCase() })} maxLength={3} />
              </div>
              <div className="form-group">
                <label>Sector</label>
                <input value={editing.sector || ''} onChange={(e) => setEditing({ ...editing, sector: e.target.value })} placeholder="e.g. Technology" />
              </div>
              <div className="form-group">
                <label>Industry</label>
                <input value={editing.industry || ''} onChange={(e) => setEditing({ ...editing, industry: e.target.value })} placeholder="e.g. Semiconductors" />
              </div>
              <div className="form-group">
                <label>Region</label>
                <input value={editing.region || ''} onChange={(e) => setEditing({ ...editing, region: e.target.value })} placeholder="e.g. North America" />
              </div>
              <div className="form-group">
                <label>Risk Class (1-7)</label>
                <select
                  value={editing.risk_class ?? ''}
                  onChange={(e) => setEditing({ ...editing, risk_class: e.target.value ? Number(e.target.value) as RiskClass : null })}
                >
                  <option value="">-</option>
                  {[1,2,3,4,5,6,7].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Rating</label>
                <input value={editing.rating || ''} onChange={(e) => setEditing({ ...editing, rating: e.target.value })} placeholder="e.g. AAA, BB+" />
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
