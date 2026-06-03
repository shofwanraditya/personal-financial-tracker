import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { formatCurrency, formatPercent } from "../utils/formatters.js";

export default function MetricCard({
  title,
  value,
  icon: Icon,
  tone = "teal",
  helper,
  percentage,
  trend,
  formatter = formatCurrency,
}) {
  const toneMap = {
    teal: "bg-teal-50 text-finance-teal",
    green: "bg-emerald-50 text-finance-green",
    rose: "bg-rose-50 text-finance-rose",
    navy: "bg-blue-50 text-finance-navy",
    amber: "bg-amber-50 text-finance-amber",
  };

  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-black text-ink sm:text-3xl">{formatter(value)}</p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${toneMap[tone]}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className="mt-4 flex min-h-5 items-center justify-between gap-3 text-xs">
        <span className="font-medium text-slate-500">{helper}</span>
        {percentage !== undefined && (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-bold text-slate-700">
            <TrendIcon size={14} />
            {formatPercent(percentage)}
          </span>
        )}
      </div>
    </section>
  );
}
