import { fmtCurrency } from '../utils';

export default function OverviewCards({
  income,
  expense,
  currency
}: {
  income: number;
  expense: number;
  currency: string;
}) {
  const net = income - expense;
  return (
    <div className="kpis">
      <div className="kpi card fade-in">
        <div className="label">Income</div>
        <div className="value">{fmtCurrency(income, currency)}</div>
      </div>
      <div className="kpi card fade-in">
        <div className="label">Expenses</div>
        <div className="value">{fmtCurrency(expense, currency)}</div>
      </div>
      <div className="kpi card fade-in">
        <div className="label">Net</div>
        <div className="value">{fmtCurrency(net, currency)}</div>
      </div>
    </div>
  );
}