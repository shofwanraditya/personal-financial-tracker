import { BrainCircuit, TrendingDown, Wallet } from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "../api/client.js";
import Alert from "../components/Alert.jsx";
import ChartPanel from "../components/ChartPanel.jsx";
import { BalanceAreaChart, ExpensePieChart } from "../components/FinanceCharts.jsx";
import InsightCard from "../components/InsightCard.jsx";
import MetricCard from "../components/MetricCard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { currentMonth } from "../utils/formatters.js";

export default function Analytics() {
  const [month, setMonth] = useState(currentMonth());
  const [insights, setInsights] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [charts, setCharts] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError("");

    Promise.all([api.getInsights(month), api.getPrediction(month), api.getDashboardCharts({ month, months: 6 })])
      .then(([insightData, predictionData, chartData]) => {
        if (!isMounted) return;
        setInsights(insightData);
        setPrediction(predictionData);
        setCharts(chartData);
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

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Insight pengeluaran, prediksi saldo, dan rekomendasi penghematan.">
        <input className="field w-40" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
      </PageHeader>

      {error && <Alert type="danger">{error}</Alert>}

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
          Memuat insight...
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <MetricCard
              title="Prediksi Saldo Akhir"
              value={prediction?.predicted_end_balance}
              icon={BrainCircuit}
              tone="teal"
              helper={prediction?.method}
            />
            <MetricCard title="Saldo Saat Ini" value={prediction?.current_balance} icon={Wallet} tone="navy" helper={`Confidence: ${prediction?.confidence || "-"}`} />
            <MetricCard title="Sisa Cashflow Prediksi" value={prediction?.predicted_remaining_cashflow} icon={TrendingDown} tone="amber" helper="Perubahan sampai akhir bulan" />
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            <ChartPanel title="Saldo Harian" subtitle="Data yang menjadi dasar prediksi sederhana.">
              <BalanceAreaChart data={charts?.balance_trend} />
            </ChartPanel>
            <ChartPanel title="Kategori Pengeluaran" subtitle="Kategori terbesar menjadi bahan rekomendasi.">
              <ExpensePieChart data={charts?.expense_by_category} />
            </ChartPanel>
          </div>

          <section className="mt-6">
            <div className="mb-3">
              <h2 className="text-lg font-black text-ink">Insight AI</h2>
              <p className="mt-1 text-sm text-slate-500">Hasil analisis pola transaksi bulan terpilih.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {insights.map((insight, index) => (
                <InsightCard key={`${insight.title}-${index}`} insight={insight} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
