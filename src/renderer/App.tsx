import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import AccountsPage from './pages/AccountsPage';
import AssetsPage from './pages/AssetsPage';
import HoldingsPage from './pages/HoldingsPage';
import TransactionsPage from './pages/TransactionsPage';
import ImportPage from './pages/ImportPage';

type Page = 'dashboard' | 'accounts' | 'assets' | 'holdings' | 'transactions' | 'import';

const NAV_ITEMS: { key: Page; label: string; icon: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: '\u25A6' },
  { key: 'accounts', label: 'Accounts', icon: '\u2630' },
  { key: 'assets', label: 'Assets', icon: '\u2666' },
  { key: 'holdings', label: 'Holdings', icon: '\u25CE' },
  { key: 'transactions', label: 'Transactions', icon: '\u21C4' },
  { key: 'import', label: 'Import Data', icon: '\u21E7' },
];

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />;
      case 'accounts': return <AccountsPage />;
      case 'assets': return <AssetsPage />;
      case 'holdings': return <HoldingsPage />;
      case 'transactions': return <TransactionsPage />;
      case 'import': return <ImportPage />;
    }
  };

  return (
    <>
      <div className="sidebar">
        <div className="sidebar-title">Portfolio Manager</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={page === item.key ? 'active' : ''}
              onClick={() => setPage(item.key)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="main-content">
        {renderPage()}
      </div>
    </>
  );
}
