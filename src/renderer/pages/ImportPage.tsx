import React, { useState } from 'react';
import { api } from '../preload';
import { useData } from '../hooks/useData';
import { Account } from '../../shared/types';

interface CsvRow {
  [key: string]: string;
}

export default function ImportPage() {
  const { data: accounts } = useData<Account[]>(() => api.listAccounts());

  const [tab, setTab] = useState<'csv' | 'pdf'>('csv');
  const [filePath, setFilePath] = useState('');
  const [delimiter, setDelimiter] = useState('');
  const [skipRows, setSkipRows] = useState(0);
  const [csvData, setCsvData] = useState<CsvRow[] | null>(null);
  const [pdfText, setPdfText] = useState('');
  const [pdfTable, setPdfTable] = useState<string[][] | null>(null);
  const [loading, setLoading] = useState(false);

  // Number format settings for preview
  const [decimalSep, setDecimalSep] = useState<'.' | ','>('.');
  const [thousandSep, setThousandSep] = useState<',' | '.' | ' ' | ''>(',');

  const pickFile = async () => {
    const exts = tab === 'csv'
      ? [{ name: 'CSV Files', extensions: ['csv', 'txt'] }]
      : [{ name: 'PDF Files', extensions: ['pdf'] }];
    const path = await api.openFileDialog(exts);
    if (path) setFilePath(path);
  };

  const loadCsv = async () => {
    if (!filePath) return;
    setLoading(true);
    try {
      const rows = await api.importCsv({ filePath, delimiter: delimiter || undefined, skipRows });
      setCsvData(rows);
    } catch (err) {
      console.error(err);
      alert('Failed to parse CSV: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const loadPdf = async () => {
    if (!filePath) return;
    setLoading(true);
    try {
      const result = await api.importPdf(filePath);
      setPdfText(result.text);
      setPdfTable(result.table);
    } catch (err) {
      console.error(err);
      alert('Failed to parse PDF: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const columns = csvData && csvData.length > 0 ? Object.keys(csvData[0]) : [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Import Data</h1>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'csv' ? 'active' : ''}`} onClick={() => setTab('csv')}>CSV Import</button>
        <button className={`tab ${tab === 'pdf' ? 'active' : ''}`} onClick={() => setTab('pdf')}>PDF Import</button>
      </div>

      {tab === 'csv' && (
        <div>
          <div className="card">
            <div className="card-title">CSV File Settings</div>
            <div className="form-grid" style={{ marginTop: 16 }}>
              <div className="form-group full-width">
                <label>File</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={filePath} readOnly style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: 13 }} placeholder="Select a CSV file..." />
                  <button className="btn" onClick={pickFile}>Browse...</button>
                </div>
              </div>
              <div className="form-group">
                <label>Delimiter (auto if empty)</label>
                <select value={delimiter} onChange={(e) => setDelimiter(e.target.value)}>
                  <option value="">Auto-detect</option>
                  <option value=",">,  (comma)</option>
                  <option value=";">; (semicolon)</option>
                  <option value="\t">Tab</option>
                  <option value="|">| (pipe)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Skip Header Rows</label>
                <input type="number" min={0} value={skipRows} onChange={(e) => setSkipRows(parseInt(e.target.value) || 0)} />
              </div>
              <div className="form-group">
                <label>Decimal Separator</label>
                <select value={decimalSep} onChange={(e) => setDecimalSep(e.target.value as '.' | ',')}>
                  <option value=".">. (dot)</option>
                  <option value=",">, (comma)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Thousands Separator</label>
                <select value={thousandSep} onChange={(e) => setThousandSep(e.target.value as ',' | '.' | ' ' | '')}>
                  <option value=",">, (comma)</option>
                  <option value=".">. (dot)</option>
                  <option value=" ">space</option>
                  <option value="">none</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={loadCsv} disabled={!filePath || loading}>
                {loading ? 'Loading...' : 'Load & Preview'}
              </button>
            </div>
          </div>

          {csvData && (
            <div className="card">
              <div className="card-header">
                <div className="card-title">Preview ({csvData.length} rows, {columns.length} columns)</div>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 12 }}>
                Detected columns: {columns.join(', ')}
              </p>
              <div className="import-preview">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      {columns.map((col) => <th key={col}>{col}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {csvData.slice(0, 50).map((row, i) => (
                      <tr key={i}>
                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                        {columns.map((col) => <td key={col}>{row[col]}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {csvData.length > 50 && (
                <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
                  Showing first 50 of {csvData.length} rows
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'pdf' && (
        <div>
          <div className="card">
            <div className="card-title">PDF File</div>
            <div style={{ marginTop: 16 }}>
              <div className="form-group full-width">
                <label>File</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={filePath} readOnly style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: 13 }} placeholder="Select a PDF file..." />
                  <button className="btn" onClick={pickFile}>Browse...</button>
                </div>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={loadPdf} disabled={!filePath || loading}>
                {loading ? 'Loading...' : 'Extract Text'}
              </button>
            </div>
          </div>

          {pdfText && (
            <div className="card">
              <div className="card-title">Extracted Text</div>
              <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, color: 'var(--text-muted)', marginTop: 12, maxHeight: 400, overflow: 'auto' }}>
                {pdfText}
              </pre>
            </div>
          )}

          {pdfTable && pdfTable.length > 0 && (
            <div className="card">
              <div className="card-title">Detected Table ({pdfTable.length} rows)</div>
              <div className="import-preview" style={{ marginTop: 12 }}>
                <table>
                  <tbody>
                    {pdfTable.slice(0, 50).map((row, i) => (
                      <tr key={i}>
                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                        {row.map((cell, j) => <td key={j}>{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
