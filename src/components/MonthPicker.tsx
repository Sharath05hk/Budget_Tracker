import { addMonths, monthLabel } from '../utils';

export default function MonthPicker({ month, onChange }: { month: string; onChange: (m: string) => void }) {
  return (
    <div className="row">
      <button className="btn" title="Previous month" onClick={() => onChange(addMonths(month, -1))}>‹</button>
      <input
        className="input"
        type="month"
        value={month}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Select month"
      />
      <button className="btn" title="Next month" onClick={() => onChange(addMonths(month, 1))}>›</button>
      <span className="badge">{monthLabel(month)}</span>
    </div>
  );
}