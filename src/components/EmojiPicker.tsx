import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  value?: string;
  onChange: (emoji: string) => void;
};

const RECENT_KEY = 'emoji.recents';

const EMOJIS: { char: string; label: string }[] = [
  { char: '🛒', label: 'Groceries' }, { char: '🍎', label: 'Apple' }, { char: '🥦', label: 'Vegetables' },
  { char: '🍞', label: 'Bread' }, { char: '🍗', label: 'Chicken' }, { char: '🍜', label: 'Noodles' },
  { char: '☕', label: 'Coffee' }, { char: '🍺', label: 'Beer' }, { char: '🍽️', label: 'Dining' },
  { char: '🎁', label: 'Gift' }, { char: '🎉', label: 'Party' }, { char: '🎮', label: 'Gaming' },
  { char: '🎧', label: 'Headphones' }, { char: '🎬', label: 'Movies' }, { char: '📚', label: 'Books' },
  { char: '🚌', label: 'Bus' }, { char: '🚗', label: 'Car' }, { char: '⛽', label: 'Fuel' },
  { char: '✈️', label: 'Flight' }, { char: '🏠', label: 'Home' }, { char: '💡', label: 'Electricity' },
  { char: '🔥', label: 'Gas' }, { char: '💧', label: 'Water' }, { char: '📶', label: 'Internet' },
  { char: '🧾', label: 'Bills' }, { char: '💊', label: 'Medicine' }, { char: '🩺', label: 'Health' },
  { char: '🏋️', label: 'Gym' }, { char: '🧘', label: 'Wellness' }, { char: '🛍️', label: 'Shopping' },
  { char: '👗', label: 'Clothes' }, { char: '👟', label: 'Shoes' }, { char: '💼', label: 'Salary' },
  { char: '💰', label: 'Money' }, { char: '💳', label: 'Card' }, { char: '🏦', label: 'Bank' },
  { char: '📈', label: 'Investment' }, { char: '🧳', label: 'Travel' }, { char: '🛏️', label: 'Furniture' },
  { char: '🐶', label: 'Pets' }, { char: '👨‍👩‍👧', label: 'Family' }, { char: '🪙', label: 'Coin' },
  { char: '🛠️', label: 'Tools' }, { char: '🧴', label: 'Cosmetics' }, { char: '🧹', label: 'Cleaning' },
  { char: '🚿', label: 'Shower' }, { char: '🧻', label: 'Toiletries' }, { char: '🧺', label: 'Laundry' }
];

function loadRecents(): string[] {
  try {
    const s = localStorage.getItem(RECENT_KEY);
    const arr = s ? JSON.parse(s) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}
function saveRecents(list: string[]) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 16)));
}

export default function EmojiPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [recents, setRecents] = useState<string[]>(() => loadRecents());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  useEffect(() => { if (!open) setQ(''); }, [open]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return EMOJIS;
    return EMOJIS.filter(e => e.label.toLowerCase().includes(term) || e.char.includes(term));
  }, [q]);

  function pick(char: string) {
    onChange(char);
    const next = [char, ...recents.filter(c => c !== char)];
    setRecents(next);
    saveRecents(next);
    setOpen(false);
  }

  return (
    <div className="emoji-picker" ref={ref}>
      <button type="button" className="btn emoji-btn" onClick={() => setOpen(o => !o)} aria-haspopup="dialog" aria-expanded={open}>
        {value || '🏷️'}
      </button>
      {open && (
        <div className="emoji-pop" role="dialog" aria-label="Choose emoji">
          <input
            className="input emoji-search"
            placeholder="Search emoji (e.g., food, car)"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
          {recents.length > 0 && (
            <>
              <div className="emoji-section-title">Recent</div>
              <div className="emoji-grid">
                {recents.map((c, i) => (
                  <button key={`${c}-${i}`} className="emoji-item" onClick={() => pick(c)}>{c}</button>
                ))}
              </div>
            </>
          )}
          <div className="emoji-section-title">All</div>
          <div className="emoji-grid">
            {filtered.map(e => (
              <button key={e.char} className="emoji-item" title={e.label} onClick={() => pick(e.char)}>
                {e.char}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}