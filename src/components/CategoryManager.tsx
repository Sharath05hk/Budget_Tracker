import { useEffect, useMemo, useState } from 'react';
import { Category } from '../types';
import { db } from '../db';
import EmojiPicker from './EmojiPicker';

export default function CategoryManager({
  categories,
  onRefresh
}: {
  categories: Category[];
  onRefresh: () => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'expense'|'income'>('expense');
  const [emoji, setEmoji] = useState('📝');
  const [color, setColor] = useState('#2563eb'); // default matches theme

  async function addCategory() {
    if (!name.trim()) return;
    await db.categories.add({ id: crypto.randomUUID(), name: name.trim(), emoji, color, type });
    setName('');
    onRefresh();
  }

  async function renameCategory(id: string, newName: string) {
    await db.categories.update(id, { name: newName });
    onRefresh();
  }
  async function changeColor(id: string, newColor: string) {
    await db.categories.update(id, { color: newColor });
    onRefresh();
  }
  async function changeEmoji(id: string, newEmoji: string) {
    await db.categories.update(id, { emoji: newEmoji });
    onRefresh();
  }

  const txCounts = useTxCounts(categories);

  async function removeCategory(id: string) {
    if ((txCounts.get(id) ?? 0) > 0) {
      alert('Cannot delete: category has transactions.');
      return;
    }
    await db.categories.delete(id);
    onRefresh();
  }

  const expense = useMemo(() => categories.filter(c => c.type === 'expense'), [categories]);
  const income = useMemo(() => categories.filter(c => c.type === 'income'), [categories]);

  return (
    <div className="card grid">
      <strong className="section-title">Categories</strong>
      <div className="row">
        <input className="input" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <EmojiPicker value={emoji} onChange={setEmoji} />
        <input className="input" type="color" value={color} onChange={e=>setColor(e.target.value)} />
        <select className="select" value={type} onChange={e=>setType(e.target.value as any)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <button className="btn primary" onClick={addCategory}>Add</button>
      </div>
      <div className="grid grid-2">
        <div>
          <div style={{ color: 'var(--muted)', marginBottom: 4 }}>Expense</div>
          {expense.map(c => (
            <CategoryRow
              key={c.id}
              c={c}
              onRename={renameCategory}
              onColor={changeColor}
              onEmoji={changeEmoji}
              onDelete={removeCategory}
              count={txCounts.get(c.id) ?? 0}
            />
          ))}
        </div>
        <div>
          <div style={{ color: 'var(--muted)', marginBottom: 4 }}>Income</div>
          {income.map(c => (
            <CategoryRow
              key={c.id}
              c={c}
              onRename={renameCategory}
              onColor={changeColor}
              onEmoji={changeEmoji}
              onDelete={removeCategory}
              count={txCounts.get(c.id) ?? 0}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryRow({
  c, count, onRename, onColor, onEmoji, onDelete
}: {
  c: Category; count: number;
  onRename: (id: string, name: string) => void;
  onColor: (id: string, color: string) => void;
  onEmoji: (id: string, emoji: string) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState(c.name);
  useEffect(() => setName(c.name), [c.name]);
  return (
    <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
      <span className="badge" style={{ borderColor: c.color }}>
        <span>{c.emoji || '🏷️'}</span><span>{c.name}</span>
      </span>
      <div className="row">
        <EmojiPicker value={c.emoji || '🏷️'} onChange={(e)=>onEmoji(c.id, e)} />
        <input className="input" style={{ width: 140 }} value={name} onChange={e=>setName(e.target.value)} />
        <button className="btn" onClick={() => onRename(c.id, name)}>Save</button>
        <input className="input" type="color" value={c.color || '#2563eb'} onChange={e=>onColor(c.id, e.target.value)} />
        <button className="btn danger" disabled={count > 0} onClick={() => onDelete(c.id)}>{count > 0 ? `Used (${count})` : 'Delete'}</button>
      </div>
    </div>
  );
}

function useTxCounts(categories: Category[]) {
  const [map, setMap] = useState<Map<string, number>>(new Map());
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { db } = await import('../db');
      const counts = new Map<string, number>();
      for (const c of categories) {
        const n = await db.transactions.where('categoryId').equals(c.id).count();
        counts.set(c.id, n);
      }
      if (!cancelled) setMap(counts);
    })();
    return () => { cancelled = true; };
  }, [categories]);
  return map;
}