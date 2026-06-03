import { AlertTriangle, Save, WalletCards } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { api } from "../api/client.js";
import Alert from "../components/Alert.jsx";
import MetricCard from "../components/MetricCard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { EXPENSE_CATEGORIES } from "../constants.js";
import { currentMonth, formatCurrency } from "../utils/formatters.js";

function buildEntries(categoryBudgets = []) {
  const existing = Object.fromEntries(categoryBudgets.map((item) => [item.category, item.amount]));
  return EXPENSE_CATEGORIES.map((category) => ({
    category: category.value,
    label: category.label,
    amount: existing[category.value] ?? 0,
  }));
}

export default function BudgetPlanner() {
  const [month, setMonth] = useState(currentMonth());
  const [totalBudget, setTotalBudget] = useState("");
  const [entries, setEntries] = useState(buildEntries());
  const [warnings, setWarnings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function loadBudget() {
    setError("");
    setMessage("");
    return Promise.all([api.getBudget(month), api.getBudgetWarnings(month), api.getDashboardSummary(month)])
      .then(([budgetData, warningData, summaryData]) => {
        setTotalBudget(String(budgetData.total_budget || ""));
        setEntries(buildEntries(budgetData.category_budgets));
        setWarnings(warningData);
        setSummary(summaryData);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadBudget();
  }, [month]);

  const allocatedBudget = useMemo(() => entries.reduce((total, item) => total + Number(item.amount || 0), 0), [entries]);
  const spentPercentage = summary?.total_budget > 0 ? Math.min((summary.monthly_expense / summary.total_budget) * 100, 100) : 0;

  function updateEntry(category, amount) {
    setEntries((current) => current.map((item) => (item.category === category ? { ...item, amount } : item)));
  }

  async function handleSave(event) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setMessage("");

    try {
      await api.saveBudget(month, {
        total_budget: Number(totalBudget || 0),
        category_budgets: entries.map((item) => ({
          category: item.category,
          amount: Number(item.amount || 0),
        })),
      });
      setMessage("Budget berhasil disimpan.");
      await loadBudget();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <PageHeader title="Budget Planner" subtitle="Atur budget bulanan dan batas per kategori.">
        <input className="field w-40" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        <MetricCard title="Budget Bulanan" value={summary?.total_budget} icon={WalletCards} tone="navy" helper="Batas total bulan ini" />
        <MetricCard title="Terpakai" value={summary?.monthly_expense} icon={AlertTriangle} tone={spentPercentage >= 80 ? "amber" : "teal"} helper={`${spentPercentage.toFixed(1)}% dari budget`} />
        <MetricCard title="Alokasi Kategori" value={allocatedBudget} icon={Save} tone="green" helper="Total batas kategori" />
      </div>

      <div className="mt-4 space-y-3">
        {error && <Alert type="danger">{error}</Alert>}
        {message && <Alert type="success">{message}</Alert>}
        {warnings.map((warning) => (
          <Alert key={`${warning.category}-${warning.status}`} type={warning.status === "over" ? "danger" : "warning"}>
            {warning.message} Terpakai {formatCurrency(warning.spent)} dari {formatCurrency(warning.limit)}.
          </Alert>
        ))}
      </div>

      <form onSubmit={handleSave} className="mt-4 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <section>
            <label className="block">
              <span className="label">Budget Bulanan</span>
              <input
                className="field mt-2"
                type="number"
                min="0"
                step="1000"
                value={totalBudget}
                onChange={(event) => setTotalBudget(event.target.value)}
              />
            </label>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm font-bold text-slate-600">
                <span>Progress</span>
                <span>{spentPercentage.toFixed(1)}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={[
                    "h-full rounded-full transition-all",
                    spentPercentage >= 100 ? "bg-finance-rose" : spentPercentage >= 80 ? "bg-finance-amber" : "bg-finance-teal",
                  ].join(" ")}
                  style={{ width: `${spentPercentage}%` }}
                />
              </div>
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-base font-black text-ink">Budget per Kategori</h2>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black text-slate-600">
                {formatCurrency(allocatedBudget)}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {entries.map((item) => (
                <label key={item.category} className="block rounded-lg border border-slate-200 p-3">
                  <span className="label">{item.label}</span>
                  <input
                    className="field mt-2"
                    type="number"
                    min="0"
                    step="1000"
                    value={item.amount}
                    onChange={(event) => updateEntry(item.category, event.target.value)}
                  />
                </label>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-finance-teal px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />
            {isSaving ? "Menyimpan" : "Simpan Budget"}
          </button>
        </div>
      </form>
    </div>
  );
}
