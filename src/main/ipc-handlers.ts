import { ipcMain, dialog, BrowserWindow } from 'electron';
import { v4 as uuid } from 'uuid';
import { getDb } from './database';
import { IPC, Account, Asset, Holding, Transaction, ImportMapping } from '../shared/types';
import { parseCsvFile, extractNumber, parsePdfFile, extractTableFromPdfText } from './import-service';
import { parseFlexibleNumber } from './number-parser';

export function registerIpcHandlers() {
  // ── Accounts ──
  ipcMain.handle(IPC.ACCOUNTS_LIST, () => {
    return getDb().prepare('SELECT * FROM accounts ORDER BY name').all();
  });

  ipcMain.handle(IPC.ACCOUNTS_GET, (_e, id: string) => {
    return getDb().prepare('SELECT * FROM accounts WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.ACCOUNTS_CREATE, (_e, data: Partial<Account>) => {
    const id = uuid();
    getDb()
      .prepare(
        `INSERT INTO accounts (id, name, institution, account_type, currency, notes)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(id, data.name, data.institution || '', data.account_type || 'broker', data.currency || 'EUR', data.notes || '');
    return getDb().prepare('SELECT * FROM accounts WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.ACCOUNTS_UPDATE, (_e, id: string, data: Partial<Account>) => {
    getDb()
      .prepare(
        `UPDATE accounts SET name=?, institution=?, account_type=?, currency=?, notes=?, updated_at=datetime('now')
         WHERE id=?`
      )
      .run(data.name, data.institution, data.account_type, data.currency, data.notes, id);
    return getDb().prepare('SELECT * FROM accounts WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.ACCOUNTS_DELETE, (_e, id: string) => {
    getDb().prepare('DELETE FROM accounts WHERE id = ?').run(id);
    return { success: true };
  });

  // ── Assets ──
  ipcMain.handle(IPC.ASSETS_LIST, () => {
    return getDb().prepare('SELECT * FROM assets ORDER BY name').all();
  });

  ipcMain.handle(IPC.ASSETS_GET, (_e, id: string) => {
    return getDb().prepare('SELECT * FROM assets WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.ASSETS_CREATE, (_e, data: Partial<Asset>) => {
    const id = uuid();
    getDb()
      .prepare(
        `INSERT INTO assets (id, name, isin, symbol, category, currency, sector, industry, region, risk_class, rating, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id, data.name, data.isin || '', data.symbol || '', data.category || 'other',
        data.currency || 'EUR', data.sector || '', data.industry || '', data.region || '',
        data.risk_class ?? null, data.rating || '', data.notes || ''
      );
    return getDb().prepare('SELECT * FROM assets WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.ASSETS_UPDATE, (_e, id: string, data: Partial<Asset>) => {
    getDb()
      .prepare(
        `UPDATE assets SET name=?, isin=?, symbol=?, category=?, currency=?, sector=?, industry=?,
         region=?, risk_class=?, rating=?, notes=?, updated_at=datetime('now')
         WHERE id=?`
      )
      .run(
        data.name, data.isin, data.symbol, data.category, data.currency, data.sector,
        data.industry, data.region, data.risk_class ?? null, data.rating, data.notes, id
      );
    return getDb().prepare('SELECT * FROM assets WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.ASSETS_DELETE, (_e, id: string) => {
    getDb().prepare('DELETE FROM assets WHERE id = ?').run(id);
    return { success: true };
  });

  // ── Holdings ──
  ipcMain.handle(IPC.HOLDINGS_LIST, () => {
    return getDb()
      .prepare(
        `SELECT h.*, a.name as account_name, s.name as asset_name, s.category as asset_category, s.currency as asset_currency
         FROM holdings h
         JOIN accounts a ON h.account_id = a.id
         JOIN assets s ON h.asset_id = s.id
         ORDER BY s.name`
      )
      .all();
  });

  ipcMain.handle(IPC.HOLDINGS_BY_ACCOUNT, (_e, accountId: string) => {
    return getDb()
      .prepare(
        `SELECT h.*, a.name as account_name, s.name as asset_name, s.category as asset_category, s.currency as asset_currency
         FROM holdings h
         JOIN accounts a ON h.account_id = a.id
         JOIN assets s ON h.asset_id = s.id
         WHERE h.account_id = ?
         ORDER BY s.name`
      )
      .all(accountId);
  });

  ipcMain.handle(IPC.HOLDINGS_UPSERT, (_e, data: Partial<Holding>) => {
    const existing = getDb()
      .prepare('SELECT id FROM holdings WHERE account_id = ? AND asset_id = ?')
      .get(data.account_id, data.asset_id) as { id: string } | undefined;

    if (existing) {
      getDb()
        .prepare(
          `UPDATE holdings SET quantity=?, cost_basis=?, current_price=?, current_value=?, notes=?, last_updated=datetime('now')
           WHERE id=?`
        )
        .run(data.quantity, data.cost_basis, data.current_price, data.current_value, data.notes || '', existing.id);
      return getDb().prepare('SELECT * FROM holdings WHERE id = ?').get(existing.id);
    } else {
      const id = uuid();
      getDb()
        .prepare(
          `INSERT INTO holdings (id, account_id, asset_id, quantity, cost_basis, current_price, current_value, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(id, data.account_id, data.asset_id, data.quantity, data.cost_basis, data.current_price, data.current_value, data.notes || '');
      return getDb().prepare('SELECT * FROM holdings WHERE id = ?').get(id);
    }
  });

  ipcMain.handle(IPC.HOLDINGS_DELETE, (_e, id: string) => {
    getDb().prepare('DELETE FROM holdings WHERE id = ?').run(id);
    return { success: true };
  });

  // ── Transactions ──
  ipcMain.handle(IPC.TRANSACTIONS_LIST, (_e, filters?: { account_id?: string; asset_id?: string }) => {
    let sql = `SELECT t.*, a.name as account_name, s.name as asset_name
               FROM transactions t
               JOIN accounts a ON t.account_id = a.id
               LEFT JOIN assets s ON t.asset_id = s.id
               WHERE 1=1`;
    const params: string[] = [];
    if (filters?.account_id) {
      sql += ' AND t.account_id = ?';
      params.push(filters.account_id);
    }
    if (filters?.asset_id) {
      sql += ' AND t.asset_id = ?';
      params.push(filters.asset_id);
    }
    sql += ' ORDER BY t.date DESC';
    return getDb().prepare(sql).all(...params);
  });

  ipcMain.handle(IPC.TRANSACTIONS_CREATE, (_e, data: Partial<Transaction>) => {
    const id = uuid();
    getDb()
      .prepare(
        `INSERT INTO transactions (id, account_id, asset_id, type, date, quantity, price, amount, fee, currency, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id, data.account_id, data.asset_id || null, data.type, data.date,
        data.quantity || 0, data.price || 0, data.amount || 0, data.fee || 0,
        data.currency || 'EUR', data.notes || ''
      );
    return getDb().prepare('SELECT * FROM transactions WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.TRANSACTIONS_DELETE, (_e, id: string) => {
    getDb().prepare('DELETE FROM transactions WHERE id = ?').run(id);
    return { success: true };
  });

  // ── Import ──
  ipcMain.handle(IPC.IMPORT_CSV, (_e, opts: { filePath: string; delimiter?: string; skipRows?: number }) => {
    return parseCsvFile(opts);
  });

  ipcMain.handle(IPC.IMPORT_PDF, async (_e, filePath: string) => {
    const text = await parsePdfFile(filePath);
    const table = extractTableFromPdfText(text);
    return { text, table };
  });

  ipcMain.handle(IPC.IMPORT_PARSE_NUMBER, (_e, raw: string) => {
    return parseFlexibleNumber(raw);
  });

  // ── Import Mappings ──
  ipcMain.handle(IPC.MAPPINGS_LIST, () => {
    return getDb().prepare('SELECT * FROM import_mappings ORDER BY name').all();
  });

  ipcMain.handle(IPC.MAPPINGS_CREATE, (_e, data: Partial<ImportMapping>) => {
    const id = uuid();
    getDb()
      .prepare(
        `INSERT INTO import_mappings (id, name, account_id, file_type, delimiter, decimal_separator, thousand_separator, date_format, column_mapping, skip_rows)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id, data.name, data.account_id, data.file_type || 'csv',
        data.delimiter || ',', data.decimal_separator || '.', data.thousand_separator || ',',
        data.date_format || 'YYYY-MM-DD',
        JSON.stringify(data.column_mapping || {}), data.skip_rows || 0
      );
    return getDb().prepare('SELECT * FROM import_mappings WHERE id = ?').get(id);
  });

  ipcMain.handle(IPC.MAPPINGS_DELETE, (_e, id: string) => {
    getDb().prepare('DELETE FROM import_mappings WHERE id = ?').run(id);
    return { success: true };
  });

  // ── File Dialog ──
  ipcMain.handle(IPC.DIALOG_OPEN_FILE, async (_e, filters?: { name: string; extensions: string[] }[]) => {
    const win = BrowserWindow.getFocusedWindow();
    if (!win) return null;
    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: filters || [
        { name: 'CSV Files', extensions: ['csv', 'txt'] },
        { name: 'PDF Files', extensions: ['pdf'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  // ── Dashboard Summary ──
  ipcMain.handle(IPC.DASHBOARD_SUMMARY, () => {
    const db = getDb();

    const totalValue = db
      .prepare('SELECT COALESCE(SUM(current_value), 0) as total FROM holdings')
      .get() as { total: number };

    const totalCost = db
      .prepare('SELECT COALESCE(SUM(cost_basis), 0) as total FROM holdings')
      .get() as { total: number };

    const byCategory = db
      .prepare(
        `SELECT s.category, SUM(h.current_value) as value, COUNT(*) as count
         FROM holdings h JOIN assets s ON h.asset_id = s.id
         GROUP BY s.category ORDER BY value DESC`
      )
      .all();

    const byAccount = db
      .prepare(
        `SELECT a.name, a.institution, SUM(h.current_value) as value, COUNT(*) as count
         FROM holdings h JOIN accounts a ON h.account_id = a.id
         GROUP BY h.account_id ORDER BY value DESC`
      )
      .all();

    const byCurrency = db
      .prepare(
        `SELECT s.currency, SUM(h.current_value) as value
         FROM holdings h JOIN assets s ON h.asset_id = s.id
         GROUP BY s.currency ORDER BY value DESC`
      )
      .all();

    const accountCount = db.prepare('SELECT COUNT(*) as c FROM accounts').get() as { c: number };
    const assetCount = db.prepare('SELECT COUNT(*) as c FROM assets').get() as { c: number };
    const holdingCount = db.prepare('SELECT COUNT(*) as c FROM holdings').get() as { c: number };

    return {
      totalValue: totalValue.total,
      totalCost: totalCost.total,
      totalGain: totalValue.total - totalCost.total,
      byCategory,
      byAccount,
      byCurrency,
      accountCount: accountCount.c,
      assetCount: assetCount.c,
      holdingCount: holdingCount.c,
    };
  });
}
