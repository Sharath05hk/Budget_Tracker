import { useEffect, useMemo, useState } from 'react';
import { Category, TxType } from '../types';
import { todayISO } from '../utils';

export type OnAddTransaction = (t: {
  date: string;
  amount: number;
  type: TxType;
  categoryId: string;
  merchant?: string;
  note?: string;
}) => Promise<void>;

export default function TransactionForm({
  categories,
  onAdd
}: {
  categories: Category[];
  onAdd: OnAddTransaction;
}) {
  const [date, setDate] = useState(todayISO());
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TxType>('expense');
  const options = useMemo(() => categories.filter(c => c.type === type), [categories, type]);
  const [categoryId, setCategoryId] = useState<string>('');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!categoryId || !options.find(o => o.id === categoryId)) {
      setCategoryId(options[0]?.id ?? '');
    }
  }, [type, options, categoryId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0 || !categoryId) return;
    await onAdd({
      date,
      amount: value,
      type,
      categoryId,
      merchant: merchant || undefined,
      note: note || undefined
    });
    setAmount('');
    setMerchant('');
    setNote('');
  }

  return (
    <form onSubmit={onSubmit} className="card grid" id="quick-add" aria-labelledby="quick-add-title">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong className="section-title" id="quick-add-title">Quick Add</strong>
      </div>
      <div className="row">
        <input className="date" type="date" value={date} onChange={e=>setDate(e.target.value)} />
        <input className="number" placeholder="Amount" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} />
        <select className="select" value={type} onChange={e=>setType(e.target.value as TxType)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <select className="select" value={categoryId} onChange={e=>setCategoryId(e.target.value)}>
          {options.map(c => (
            <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
          ))}
        </select>
      </div>
      <div className="row">
        <input className="input" placeholder="Merchant" value={merchant} onChange={e=>setMerchant(e.target.value)} />
        <input className="input" placeholder="Note" value={note} onChange={e=>setNote(e.target.value)} />
        <button className="btn primary" type="submit">Add</button>
      </div>
    </form>
  );
}