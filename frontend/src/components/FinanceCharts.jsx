import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CATEGORY_COLORS, CATEGORY_LABELS } from "../constants.js";
import { formatCompactCurrency, formatCurrency } from "../utils/formatters.js";

function EmptyChart() {
  return (
    <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-sm font-semibold text-slate-400">
      Belum ada data
    </div>
  );
}

export function CashflowBarChart({ data }) {
  if (!data?.length) return <EmptyChart />;

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#94a3b8" />
          <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 12 }} stroke="#94a3b8" width={72} />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend />
          <Bar dataKey="income" name="Pemasukan" radius={[6, 6, 0, 0]} fill="#15803d" />
          <Bar dataKey="expense" name="Pengeluaran" radius={[6, 6, 0, 0]} fill="#be123c" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ExpensePieChart({ data }) {
  if (!data?.length) return <EmptyChart />;

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="category"
            innerRadius={58}
            outerRadius={92}
            paddingAngle={2}
            label={({ category }) => CATEGORY_LABELS[category] || category}
          >
            {data.map((entry) => (
              <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || "#64748b"} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend formatter={(value) => CATEGORY_LABELS[value] || value} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BalanceLineChart({ data }) {
  if (!data?.length) return <EmptyChart />;

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" minTickGap={24} />
          <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 12 }} stroke="#94a3b8" width={72} />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Line type="monotone" dataKey="balance" name="Saldo" stroke="#0f766e" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BalanceAreaChart({ data }) {
  if (!data?.length) return <EmptyChart />;

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0f766e" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" minTickGap={24} />
          <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 12 }} stroke="#94a3b8" width={72} />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Area type="monotone" dataKey="balance" name="Saldo" stroke="#0f766e" fill="url(#balanceFill)" strokeWidth={3} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
