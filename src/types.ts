export type TxType = 'expense' | 'income';

export type Transaction = {
  id: string;
  date: string;       // YYYY-MM-DD
  month: string;      // YYYY-MM
  amount: number;     // positive
  type: TxType;
  categoryId: string;
  merchant?: string;
  note?: string;
  createdAt: number;
  updatedAt: number;
};

export type Category = {
  id: string;
  name: string;
  emoji?: string;
  color?: string;     // hex
  type: TxType;
};

export type Budget = {
  id: string;         // `${month}_${categoryId}`
  month: string;      // YYYY-MM
  categoryId: string;
  limit: number;
};