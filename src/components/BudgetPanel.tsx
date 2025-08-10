import { useMemo } from 'react';
import { Budget, Category, Transaction } from '../types';
import { fmtCurrency } from '../utils';

export default function BudgetPanel({
  month,
  categories,
  budgets,
  transactions,
  currency,
  onSetBudget
}: {
  month: string;
  categories: Category[];
  budgets: Budget[];
  transactions: Transaction[];
  currency: string;
  onSetBudget: (categoryId: string, limit: number) => Promise<void>;
}) {
  const expenseCats = useMemo(() => categories.filter(c => c.type === 'expense'), [categories]);
  const spentByCat = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type === 'expense') map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount);
    }
    return map;
  }, [transactions]);

  const budgetByCat = useMemo(() => {
    const map = new Map<string, Budget>();
    for (const b of budgets) map.set(b.categoryId, b);
    return map;
  }, [budgets]);

  return (
    <div className="card grid">
      <strong className="section-title">Budgets ({month})</strong>
      <div className="grid">
        {expenseCats.map(c => {
          const spent = spentByCat.get(c.id) || 0;
          const b = budgetByCat.get(c.id);
          const limit = b?.limit ?? 0;
          const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
          const over = limit > 0 && spent > limit;
          return (
            <div key={c.id} className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="badge" style={{ borderColor: c.color }}><span>{c.emoji}</span><span>{c.name}</span></span>
                <span style={{ color: over ? 'var(--danger)' : 'var(--muted)' }}>
                  {fmtCurrency(spent, currency)} / {fmtCurrency(limit, currency)}
                </span>
              </div>
              <div className="progress" style={{ margin: '8px 0' }}>
                <span style={{ width: `${pct}%`, background: over ? 'var(--danger)' : 'var(--primary)' }} />
              </div>
              <div className="row">
                <label style={{ color: 'var(--muted)' }}>Limit</label>
                <input
                  className="number"
                  type="number"
                  step="0.01"
                  min="0"
                  value={limit}
                  onChange={e => onSetBudget(c.id, Number(e.target.value))}
                  style={{ width: 180 }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}