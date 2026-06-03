import { Download, FileText, PiggyBank, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "../api/client.js";
import Alert from "../components/Alert.jsx";
import ChartPanel from "../components/ChartPanel.jsx";
import { BalanceLineChart, CashflowBarChart, ExpensePieChart } from "../components/FinanceCharts.jsx";
import MetricCard from "../components/MetricCard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import { currentMonth, formatCurrency, formatPercent } from "../utils/formatters.js";

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError("");

    Promise.all([
      api.getDashboardSummary(month),
      api.getDashboardCharts({ month, months: 6 }),
      api.getTransactions({ limit: 6 }),
    ])
      .then(([summaryData, chartData, transactionsData]) => {
        if (!isMounted) return;
        setSummary(summaryData);
        setCharts(chartData);
        setRecentTransactions(transactionsData);
      })
      .catch((err) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [month]);

  const budgetPercentage =
    summary?.total_budget > 0 ? Math.min((summary.monthly_expense / summary.total_budget) * 100, 100) : 0;

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Ringkasan saldo, budget, dan pola transaksi bulan berjalan.">
        <input className="field w-40" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        <a
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          href={api.pdfReportUrl(month)}
          target="_blank"
          rel="noreferrer"
        >
          <FileText size={16} />
          PDF
        </a>
        <a
          className="inline-flex items-center gap-2 rounded-lg bg-finance-teal px-3 py-2 text-sm font-bold text-white transition hover:bg-teal-700"
          href={api.csvExportUrl({})}
        >
          <Download size={16} />
          CSV
        </a>
      </PageHeader>

      {error && <Alert type="danger">{error}</Alert>}

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
          Memuat dashboard...
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <MetricCard title="Saldo Saat Ini" value={summary?.current_balance} icon={Wallet} tone="navy" helper="Akumulasi semua transaksi" />
            <MetricCard title="Pemasukan Bulan Ini" value={summary?.monthly_income} icon={TrendingUp} tone="green" helper="Total income bulan terpilih" />
            <MetricCard title="Pengeluaran Bulan Ini" value={summary?.monthly_expense} icon={TrendingDown} tone="rose" helper="Total expense bulan terpilih" />
            <MetricCard title="Sisa Budget" value={summary?.remaining_budget} icon={PiggyBank} tone="amber" helper={summary?.budget_status || "not_set"} />
            <MetricCard
              title="Rasio Pengeluaran"
              value={summary?.expense_ratio_percent}
              icon={TrendingDown}
              tone="teal"
              helper="Terhadap pemasukan"
              formatter={formatPercent}
            />
          </div>

          <section className="mt-4 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="font-black text-ink">Progress Budget</span>
              <span className="font-bold text-slate-500">
                {formatCurrency(summary?.monthly_expense)} / {formatCurrency(summary?.total_budget)}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className={[
                  "h-full rounded-full transition-all",
                  budgetPercentage >= 100 ? "bg-finance-rose" : budgetPercentage >= 80 ? "bg-finance-amber" : "bg-finance-teal",
                ].join(" ")}
                style={{ width: `${budgetPercentage}%` }}
              />
            </div>
          </section>

          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            <ChartPanel title="Pemasukan vs Pengeluaran" subtitle="Perbandingan cashflow enam bulan terakhir.">
              <CashflowBarChart data={charts?.monthly_cashflow} />
            </ChartPanel>
            <ChartPanel title="Pengeluaran per Kategori" subtitle="Distribusi expense bulan terpilih.">
              <ExpensePieChart data={charts?.expense_by_category} />
            </ChartPanel>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <ChartPanel title="Perkembangan Saldo" subtitle="Saldo harian dalam bulan terpilih.">
                <BalanceLineChart data={charts?.balance_trend} />
              </ChartPanel>
            </div>
            <ChartPanel title="Transaksi Terbaru">
              <TransactionTable transactions={recentTransactions} compact />
            </ChartPanel>
          </div>
        </>
      )}
    </div>
  );
}
