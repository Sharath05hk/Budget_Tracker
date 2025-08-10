import MonthPicker from './MonthPicker';
import ThemeToggle from './ThemeToggle';

export default function Header({
  month,
  currency,
  onChangeMonth,
  onCurrency,
  onExport,
  onImport,
  onReset
}: {
  month: string;
  currency: string;
  onChangeMonth: (m: string) => void;
  onCurrency: (c: string) => void;
  onExport: () => void;
  onImport: (f: File) => void;
  onReset: () => void;
}) {
  return (
    <div className="header">
      <div className="container header-inner">
        <div className="h1">💸 Budget Tracker</div>
        <div className="row">
          <MonthPicker month={month} onChange={onChangeMonth} />
        </div>
        <div className="row" style={{ justifySelf: 'end' }}>
          <select className="select" value={currency} onChange={e => onCurrency(e.target.value)} title="Currency">
            <option>USD</option>
            <option>EUR</option>
            <option>GBP</option>
            <option>INR</option>
          </select>
          <button className="btn" onClick={onExport} title="Export JSON">Export</button>
          <label className="btn" title="Import JSON">
            Import
            <input
              type="file" accept="application/json" style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImport(f);
                e.currentTarget.value = '';
              }}
            />
          </label>
          <button className="btn danger" onClick={onReset} title="Reset all data">Reset</button>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}