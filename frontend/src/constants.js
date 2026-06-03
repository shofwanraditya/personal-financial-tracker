export const CATEGORIES = [
  { value: "makanan", label: "Makanan", type: "expense", color: "#0f766e" },
  { value: "transportasi", label: "Transportasi", type: "expense", color: "#1d3557" },
  { value: "hiburan", label: "Hiburan", type: "expense", color: "#b7791f" },
  { value: "pendidikan", label: "Pendidikan", type: "expense", color: "#7c3aed" },
  { value: "tagihan", label: "Tagihan", type: "expense", color: "#be123c" },
  { value: "kesehatan", label: "Kesehatan", type: "expense", color: "#15803d" },
  { value: "belanja", label: "Belanja", type: "expense", color: "#0369a1" },
  { value: "investasi", label: "Investasi", type: "income", color: "#047857" },
  { value: "gaji", label: "Gaji", type: "income", color: "#2563eb" },
  { value: "freelance", label: "Freelance", type: "income", color: "#0891b2" },
  { value: "lainnya", label: "Lainnya", type: "both", color: "#64748b" },
];

export const EXPENSE_CATEGORIES = CATEGORIES.filter((item) => item.type === "expense" || item.type === "both");

export const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.label]));

export const CATEGORY_COLORS = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.color]));
