import { AlertTriangle, CheckCircle2, Info, Siren } from "lucide-react";

const toneMap = {
  info: {
    className: "border-blue-100 bg-blue-50 text-blue-700",
    icon: Info,
  },
  warning: {
    className: "border-amber-100 bg-amber-50 text-amber-700",
    icon: AlertTriangle,
  },
  danger: {
    className: "border-rose-100 bg-rose-50 text-rose-700",
    icon: Siren,
  },
  success: {
    className: "border-emerald-100 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
};

export default function InsightCard({ insight }) {
  const tone = toneMap[insight.severity] || toneMap.info;
  const Icon = tone.icon;

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tone.className}`}>
          <Icon size={20} />
        </div>
        <div>
          <h3 className="text-sm font-black text-ink">{insight.title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">{insight.message}</p>
        </div>
      </div>
    </article>
  );
}
