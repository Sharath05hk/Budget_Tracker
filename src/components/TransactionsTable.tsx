import { useMemo, useState } from 'react';
import { Category, Transaction } from '../types';
import { fmtCurrency } from '../utils';

export default function TransactionsTable({
  transactions,
  categories,
  currency,
  onDelete
}: {
  transactions: Transaction[];
  categories: Category[];
  currency: string;
  onDelete: (id: string) => void;
}) {
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState<string>('');

  const m = useMemo(() => {
    const cats = new Map(categories.map(c => [c.id, c]));
    let filtered = transactions;
    if (catFilter) filtered = filtered.filter(t => t.categoryId === catFilter);
    if (q) {
      const term = q.toLowerCase();
      filtered = filtered.filter(t =>
        (t.merchant || '').toLowerCase().includes(term) ||
        (t.note || '').toLowerCase().includes(term)
      );
    }
    return { cats, filtered };
  }, [transactions, categories, q, catFilter]);

  return (
    <div className="card grid">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong className="section-title">Transactions</strong>
        <div className="row">
          <select className="select" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="">All categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
            ))}
          </select>
          <input className="search" placeholder="Search merchant/note" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      <div className="table-wrap">
        <table className="table" role="grid">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Merchant</th>
              <th>Note</th>
              <th style={{ textAlign: 'right' }}>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {m.filtered.map(t => {
              const c = m.cats.get(t.categoryId);
              return (
                <tr key={t.id} className="fade-in">
                  <td>{t.date}</td>
                  <td>{t.type}</td>
                  <td>
                    <span className="badge" style={{ borderColor: c?.color }}>
                      <span>{c?.emoji}</span>
                      <span>{c?.name}</span>
                    </span>
                  </td>
                  <td>{t.merchant}</td>
                  <td>{t.note}</td>
                  <td style={{ textAlign: 'right', color: t.type === 'income' ? 'var(--primary)' : 'var(--danger)' }}>
                    {t.type === 'income' ? '+' : '-'}{fmtCurrency(t.amount, currency)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn" onClick={() => onDelete(t.id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {m.filtered.length === 0 && (
              <tr><td colSpan={7} style={{ color: 'var(--muted)' }}>No transactions</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="tx-cards">
        {m.filtered.map(t => {
          const c = m.cats.get(t.categoryId);
          return (
            <div key={t.id} className="tx-card fade-in">
              <div>
                <div><b>{c?.emoji} {c?.name}</b></div>
                <div className="meta">{t.type} • {t.date} {t.merchant ? `• ${t.merchant}` : ''}</div>
                {t.note && <div className="meta">{t.note}</div>}
              </div>
              <div style={{ textAlign: 'right', color: t.type === 'income' ? 'var(--primary)' : 'var(--danger)', fontWeight: 800 }}>
                {t.type === 'income' ? '+' : '-'}{fmtCurrency(t.amount, currency)}
                <div>
                  <button className="btn" onClick={() => onDelete(t.id)} style={{ marginTop: 6 }}>Delete</button>
                </div>
              </div>
            </div>
          );
        })}
        {m.filtered.length === 0 && (
          <div className="meta" style={{ color: 'var(--muted)' }}>No transactions</div>
        )}
      </div>
    </div>
  );
}