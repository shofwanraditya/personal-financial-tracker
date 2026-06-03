import { Download, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "../api/client.js";
import Alert from "../components/Alert.jsx";
import PageHeader from "../components/PageHeader.jsx";
import TransactionForm from "../components/TransactionForm.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import { CATEGORIES } from "../constants.js";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ type: "", category: "", start_date: "", end_date: "" });
  const [editing, setEditing] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function loadTransactions() {
    setError("");
    return api
      .getTransactions({ ...filters, limit: 200 })
      .then(setTransactions)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadTransactions();
  }, [filters.type, filters.category, filters.start_date, filters.end_date]);

  function updateFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(payload) {
    setIsSaving(true);
    setError("");
    setMessage("");
    try {
      if (editing) {
        await api.updateTransaction(editing.id, payload);
        setMessage("Transaksi berhasil diperbarui.");
      } else {
        await api.createTransaction(payload);
        setMessage("Transaksi berhasil ditambahkan.");
      }
      setEditing(null);
      setIsFormOpen(false);
      await loadTransactions();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(transaction) {
    if (!window.confirm("Hapus transaksi ini?")) return;
    setError("");
    setMessage("");
    try {
      await api.deleteTransaction(transaction.id);
      setMessage("Transaksi berhasil dihapus.");
      await loadTransactions();
    } catch (err) {
      setError(err.message);
    }
  }

  function startCreate() {
    setEditing(null);
    setIsFormOpen(true);
  }

  function startEdit(transaction) {
    setEditing(transaction);
    setIsFormOpen(true);
  }

  return (
    <div>
      <PageHeader title="Transactions" subtitle="Kelola pemasukan, pengeluaran, kategori, tanggal, dan catatan.">
        <a
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          href={api.csvExportUrl(filters)}
        >
          <Download size={16} />
          CSV
        </a>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-finance-teal px-3 py-2 text-sm font-bold text-white transition hover:bg-teal-700"
          onClick={startCreate}
        >
          <Plus size={16} />
          Tambah
        </button>
      </PageHeader>

      <div className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-soft sm:grid-cols-2 xl:grid-cols-4">
        <label>
          <span className="label">Tipe</span>
          <select className="field mt-2" value={filters.type} onChange={(event) => updateFilter("type", event.target.value)}>
            <option value="">Semua</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
        </label>
        <label>
          <span className="label">Kategori</span>
          <select className="field mt-2" value={filters.category} onChange={(event) => updateFilter("category", event.target.value)}>
            <option value="">Semua</option>
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Mulai</span>
          <input className="field mt-2" type="date" value={filters.start_date} onChange={(event) => updateFilter("start_date", event.target.value)} />
        </label>
        <label>
          <span className="label">Sampai</span>
          <input className="field mt-2" type="date" value={filters.end_date} onChange={(event) => updateFilter("end_date", event.target.value)} />
        </label>
      </div>

      <div className="space-y-3">
        {error && <Alert type="danger">{error}</Alert>}
        {message && <Alert type="success">{message}</Alert>}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <TransactionTable transactions={transactions} onEdit={startEdit} onDelete={handleDelete} />
        </section>

        <aside className={[isFormOpen ? "block" : "hidden xl:block", "rounded-lg border border-slate-200 bg-white p-4 shadow-soft"].join(" ")}>
          <div className="mb-4">
            <h2 className="text-base font-black text-ink">{editing ? "Edit Transaksi" : "Tambah Transaksi"}</h2>
            <p className="mt-1 text-sm text-slate-500">Data tersimpan ke SQLite melalui FastAPI.</p>
          </div>
          <TransactionForm
            initialValue={editing}
            onSubmit={handleSubmit}
            isSaving={isSaving}
            onCancel={() => {
              setEditing(null);
              setIsFormOpen(false);
            }}
          />
        </aside>
      </div>
    </div>
  );
}
