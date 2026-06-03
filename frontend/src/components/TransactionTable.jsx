import { Edit3, Trash2 } from "lucide-react";

import { CATEGORY_LABELS } from "../constants.js";
import { formatCurrency } from "../utils/formatters.js";

export default function TransactionTable({ transactions, onEdit, onDelete, compact = false }) {
  if (!transactions?.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm font-semibold text-slate-400">
        Belum ada transaksi
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 bg-white text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left font-black text-slate-500">Tanggal</th>
              <th className="px-4 py-3 text-left font-black text-slate-500">Kategori</th>
              <th className="px-4 py-3 text-left font-black text-slate-500">Tipe</th>
              <th className="px-4 py-3 text-right font-black text-slate-500">Nominal</th>
              {!compact && <th className="px-4 py-3 text-left font-black text-slate-500">Catatan</th>}
              {(onEdit || onDelete) && <th className="w-24 px-4 py-3 text-right font-black text-slate-500">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">{item.date}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-700">{CATEGORY_LABELS[item.category] || item.category}</td>
                <td className="px-4 py-3">
                  <span
                    className={[
                      "inline-flex rounded-md px-2 py-1 text-xs font-black",
                      item.type === "income" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
                    ].join(" ")}
                  >
                    {item.type === "income" ? "Pemasukan" : "Pengeluaran"}
                  </span>
                </td>
                <td
                  className={[
                    "whitespace-nowrap px-4 py-3 text-right font-black",
                    item.type === "income" ? "text-emerald-700" : "text-rose-700",
                  ].join(" ")}
                >
                  {item.type === "income" ? "+" : "-"}
                  {formatCurrency(item.amount)}
                </td>
                {!compact && <td className="max-w-xs truncate px-4 py-3 text-slate-500">{item.note || "-"}</td>}
                {(onEdit || onDelete) && (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {onEdit && (
                        <button type="button" className="icon-button" aria-label="Edit transaksi" onClick={() => onEdit(item)}>
                          <Edit3 size={16} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          className="icon-button hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          aria-label="Hapus transaksi"
                          onClick={() => onDelete(item)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
