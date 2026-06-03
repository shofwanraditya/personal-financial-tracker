import { Save, Server, UserRound } from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "../api/client.js";
import Alert from "../components/Alert.jsx";
import PageHeader from "../components/PageHeader.jsx";

const storageKey = "finance-tracker-settings";

export default function Settings() {
  const [settings, setSettings] = useState({
    displayName: "Mahasiswa",
    currency: "IDR",
    monthlyNote: "Fokus menekan pengeluaran terbesar.",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setSettings((current) => ({ ...current, ...JSON.parse(saved) }));
    }
  }, []);

  function updateField(field, value) {
    setSettings((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    localStorage.setItem(storageKey, JSON.stringify(settings));
    setMessage("Settings berhasil disimpan di browser.");
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Preferensi sederhana untuk tampilan dan koneksi aplikasi." />

      {message && (
        <div className="mb-4">
          <Alert type="success">{message}</Alert>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-finance-navy">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="text-base font-black text-ink">Profil</h2>
              <p className="text-sm text-slate-500">Preferensi lokal di browser.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="label">Nama Tampilan</span>
              <input
                className="field mt-2"
                value={settings.displayName}
                onChange={(event) => updateField("displayName", event.target.value)}
              />
            </label>
            <label>
              <span className="label">Mata Uang</span>
              <select className="field mt-2" value={settings.currency} onChange={(event) => updateField("currency", event.target.value)}>
                <option value="IDR">IDR</option>
                <option value="USD">USD</option>
                <option value="SGD">SGD</option>
              </select>
            </label>
          </div>

          <label className="mt-4 block">
            <span className="label">Catatan Bulanan</span>
            <textarea
              className="field mt-2 min-h-28"
              value={settings.monthlyNote}
              onChange={(event) => updateField("monthlyNote", event.target.value)}
            />
          </label>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-finance-teal px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-700"
            >
              <Save size={16} />
              Simpan
            </button>
          </div>
        </form>

        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-finance-teal">
              <Server size={20} />
            </div>
            <div>
              <h2 className="text-base font-black text-ink">Koneksi API</h2>
              <p className="text-sm text-slate-500">Backend aktif untuk data aplikasi.</p>
            </div>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-black text-slate-500">Base URL</dt>
              <dd className="mt-1 break-all font-semibold text-ink">{api.baseUrl}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-black text-slate-500">Database</dt>
              <dd className="mt-1 font-semibold text-ink">SQLite</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-black text-slate-500">Model AI</dt>
              <dd className="mt-1 font-semibold text-ink">scikit-learn Linear Regression</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
