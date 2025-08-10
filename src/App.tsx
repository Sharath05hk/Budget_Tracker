import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import OverviewCards from './components/OverviewCards';
import TransactionForm from './components/TransactionForm';
import TransactionsTable from './components/TransactionsTable';
import CategoryManager from './components/CategoryManager';
import BudgetPanel from './components/BudgetPanel';
import DonutChart from './components/charts/DonutChart';
import Sparkline from './components/charts/Sparkline';
import { Budget, Category, Transaction } from './types';
import { addTransaction, exportJSON, getMonthData, importJSON, initDB, removeTransaction, resetAll, upsertBudget } from './db';
import { daysInMonth, monthKey } from './utils';

export default function App() {
  const [month, setMonth] = useState(() => monthKey(new Date()));
  const [currency, setCurrency] = useState<string>(() => localStorage.getItem('currency') || 'USD');
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh(m = month) {
    setLoading(true);
    const data = await getMonthData(m);
    setCategories(data.categories);
    setTransactions(data.txs);
    setBudgets(data.budgets);
    setLoading(false);
  }

  useEffect(() => {
    (async () => {
      await initDB();
      await refresh();
    })();
  }, []);

  useEffect(() => { refresh(month); }, [month]);
  useEffect(() => { localStorage.setItem('currency', currency); }, [currency]);

  const summary = useMemo(() => {
    let income = 0, expense = 0;
    for (const t of transactions) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    }
    return { income, expense, net: income - expense };
  }, [transactions]);

  const spendByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) if (t.type === 'expense') map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount);
    const items = categories
      .filter(c => c.type === 'expense')
      .map(c => ({ label: c.name, value: map.get(c.id) || 0, color: c.color || '#999' }))
      .filter(i => i.value > 0)
      .sort((a, b) => b.value - a.value);
    return items;
  }, [transactions, categories]);

  const dailyNet = useMemo(() => {
    const days = daysInMonth(month);
    const arr = Array(days).fill(0);
    for (const t of transactions) {
      const day = Number(t.date.slice(8, 10));
      const delta = t.type === 'income' ? t.amount : -t.amount;
      arr[day - 1] += delta;
    }
    for (let i = 1; i < arr.length; i++) arr[i] += arr[i - 1];
    return arr;
  }, [transactions, month]);

  async function handleAdd(t: Parameters<typeof addTransaction>[0]) {
    await addTransaction(t);
    await refresh();
    if (window.innerWidth < 720) document.getElementById('transactions')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleDelete(id: string) {
    await removeTransaction(id);
    await refresh();
  }

  async function handleExport() {
    const data = await exportJSON();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget_${month}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(file: File) {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!confirm('Importing will replace your current data. Continue?')) return;
    await importJSON(data);
    await refresh();
  }

  async function handleReset() {
    if (!confirm('This will clear all data. Continue?')) return;
    await resetAll();
    await refresh();
  }

  async function handleSetBudget(categoryId: string, limit: number) {
    await upsertBudget(month, categoryId, Math.max(0, limit));
    await refresh();
  }

  return (
    <>
      <Header
        month={month}
        currency={currency}
        onChangeMonth={setMonth}
        onCurrency={setCurrency}
        onExport={handleExport}
        onImport={handleImport}
        onReset={handleReset}
      />
      <div className="container grid">
        <OverviewCards income={summary.income} expense={summary.expense} currency={currency} />

        <div className="card chart-card">
          <DonutChart
            data={spendByCategory}
            totalLabel={summary.expense > 0 ? `${currency} ${summary.expense.toFixed(0)}` : 'No spend'}
          />
          <div className="legend">
            <div className="section-title">Spend by category</div>
            {spendByCategory.length === 0 && <div style={{ color: 'var(--muted)' }}>No expenses yet</div>}
            {spendByCategory.slice(0, 8).map(seg => (
              <div key={seg.label} className="row">
                <span className="row" style={{ gap: 8 }}>
                  <span style={{ width: 10, height: 10, background: seg.color, display: 'inline-block', borderRadius: 3 }} />
                  <span>{seg.label}</span>
                </span>
                <span style={{ marginLeft: 'auto' }}>{currency} {seg.value.toFixed(2)}</span>
              </div>
            ))}
            <div>
              <div className="section-title" style={{ marginTop: 8 }}>Monthly net</div>
              <Sparkline points={dailyNet} />
            </div>
          </div>
        </div>

        <div className="grid grid-2">
          <TransactionForm categories={categories} onAdd={async (t) => handleAdd(t)} />
          <BudgetPanel
            month={month}
            categories={categories}
            budgets={budgets}
            transactions={transactions}
            currency={currency}
            onSetBudget={handleSetBudget}
          />
        </div>

        <div id="transactions">
          <TransactionsTable transactions={transactions} categories={categories} currency={currency} onDelete={handleDelete} />
        </div>

        <CategoryManager categories={categories} onRefresh={() => refresh()} />

        {loading && <div className="card" style={{ textAlign: 'center' }}>Loading…</div>}
      </div>

      <div className="fab">
        <a href="#quick-add" className="btn primary">＋ Add</a>
      </div>
    </>
  );
}