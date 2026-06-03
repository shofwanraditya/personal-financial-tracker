export default function Alert({ type = "info", children }) {
  const styles = {
    info: "border-blue-100 bg-blue-50 text-blue-700",
    success: "border-emerald-100 bg-emerald-50 text-emerald-700",
    warning: "border-amber-100 bg-amber-50 text-amber-700",
    danger: "border-rose-100 bg-rose-50 text-rose-700",
  };

  return <div className={`rounded-lg border px-4 py-3 text-sm font-semibold ${styles[type]}`}>{children}</div>;
}
