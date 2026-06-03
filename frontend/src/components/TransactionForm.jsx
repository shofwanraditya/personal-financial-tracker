import { Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { CATEGORIES } from "../constants.js";
import { toInputDate } from "../utils/formatters.js";

const initialState = {
  type: "expense",
  amount: "",
  category: "makanan",
  date: toInputDate(),
  note: "",
};

export default function TransactionForm({ initialValue, onSubmit, onCancel, isSaving = false }) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (initialValue) {
      setForm({
        type: initialValue.type,
        amount: String(initialValue.amount),
        category: initialValue.category,
        date: initialValue.date,
        note: initialValue.note || "",
      });
    } else {
      setForm(initialState);
    }
  }, [initialValue]);

  const categoryOptions = useMemo(
    () => CATEGORIES.filter((item) => item.type === form.type || item.type === "both"),
    [form.type],
  );

  useEffect(() => {
    if (!categoryOptions.some((item) => item.value === form.category)) {
      setForm((current) => ({ ...current, category: categoryOptions[0]?.value || "lainnya" }));
    }
  }, [categoryOptions, form.category]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      ...form,
      amount: Number(form.amount),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className="label">Tipe</span>
        <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
          {[
            { value: "income", label: "Pemasukan" },
            { value: "expense", label: "Pengeluaran" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              className={[
                "rounded-md px-3 py-2 text-sm font-bold transition",
                form.type === item.value ? "bg-white text-finance-teal shadow-sm" : "text-slate-500 hover:text-ink",
              ].join(" ")}
              onClick={() => updateField("type", item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Nominal</span>
          <input
            className="field mt-2"
            type="number"
            min="1"
            step="1000"
            value={form.amount}
            onChange={(event) => updateField("amount", event.target.value)}
            required
          />
        </label>
        <label className="block">
          <span className="label">Tanggal</span>
          <input
            className="field mt-2"
            type="date"
            value={form.date}
            onChange={(event) => updateField("date", event.target.value)}
            required
          />
        </label>
      </div>

      <label className="block">
        <span className="label">Kategori</span>
        <select className="field mt-2" value={form.category} onChange={(event) => updateField("category", event.target.value)}>
          {categoryOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="label">Catatan</span>
        <textarea
          className="field mt-2 min-h-24 resize-y"
          value={form.note}
          maxLength={255}
          onChange={(event) => updateField("note", event.target.value)}
        />
      </label>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            onClick={onCancel}
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-finance-teal px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={16} />
          {isSaving ? "Menyimpan" : "Simpan"}
        </button>
      </div>
    </form>
  );
}
