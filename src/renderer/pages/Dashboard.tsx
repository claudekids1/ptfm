import React from 'react';
import { api } from '../preload';
import { useData } from '../hooks/useData';
import { formatCurrency, formatPercent, gainClass, categoryLabel } from '../helpers';
import { AssetCategory } from '../../shared/types';

interface Summary {
  totalValue: number;
  totalCost: number;
  totalGain: number;
  byCategory: { category: AssetCategory; value: number; count: number }[];
  byAccount: { name: string; institution: string; value: number; count: number }[];
  byCurrency: { currency: string; value: number }[];
  accountCount: number;
  assetCount: number;
  holdingCount: number;
}

export default function Dashboard() {
  const { data, loading } = useData<Summary>(() => api.getDashboardSummary());

  if (loading || !data) {
    return <div className="empty-state"><p>Loading...</p></div>;
  }

  const gainPct = data.totalCost > 0 ? ((data.totalGain / data.totalCost) * 100) : 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Portfolio Value</div>
          <div className="stat-value">{formatCurrency(data.totalValue)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Cost Basis</div>
          <div className="stat-value">{formatCurrency(data.totalCost)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Gain / Loss</div>
          <div className={`stat-value ${gainClass(data.totalGain)}`}>
            {formatCurrency(data.totalGain)} ({formatPercent(gainPct)})
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Positions</div>
          <div className="stat-value">{data.holdingCount}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* By Category */}
        <div className="card">
          <div className="card-title">By Category</div>
          {data.byCategory.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '12px 0' }}>No holdings yet</p>
          ) : (
            <div className="breakdown-list" style={{ marginTop: 12 }}>
              {data.byCategory.map((row) => (
                <div className="breakdown-row" key={row.category}>
                  <span className={`badge badge-${row.category}`}>{categoryLabel(row.category)}</span>
                  <div className="breakdown-bar">
                    <div
                      className="breakdown-bar-fill"
                      style={{ width: `${data.totalValue > 0 ? (row.value / data.totalValue) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="breakdown-value">{formatCurrency(row.value)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* By Account */}
        <div className="card">
          <div className="card-title">By Account</div>
          {data.byAccount.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '12px 0' }}>No holdings yet</p>
          ) : (
            <div className="breakdown-list" style={{ marginTop: 12 }}>
              {data.byAccount.map((row, i) => (
                <div className="breakdown-row" key={i}>
                  <span className="breakdown-label">{row.name}{row.institution ? ` (${row.institution})` : ''}</span>
                  <div className="breakdown-bar">
                    <div
                      className="breakdown-bar-fill"
                      style={{ width: `${data.totalValue > 0 ? (row.value / data.totalValue) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="breakdown-value">{formatCurrency(row.value)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* By Currency */}
        <div className="card">
          <div className="card-title">By Currency</div>
          {data.byCurrency.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '12px 0' }}>No holdings yet</p>
          ) : (
            <div className="breakdown-list" style={{ marginTop: 12 }}>
              {data.byCurrency.map((row) => (
                <div className="breakdown-row" key={row.currency}>
                  <span className="breakdown-label">{row.currency}</span>
                  <div className="breakdown-bar">
                    <div
                      className="breakdown-bar-fill"
                      style={{ width: `${data.totalValue > 0 ? (row.value / data.totalValue) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="breakdown-value">{formatCurrency(row.value, row.currency)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Counters */}
        <div className="card">
          <div className="card-title">Overview</div>
          <div className="breakdown-list" style={{ marginTop: 12 }}>
            <div className="breakdown-row">
              <span className="breakdown-label">Accounts</span>
              <span className="breakdown-value">{data.accountCount}</span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Distinct Assets</span>
              <span className="breakdown-value">{data.assetCount}</span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Holdings</span>
              <span className="breakdown-value">{data.holdingCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
