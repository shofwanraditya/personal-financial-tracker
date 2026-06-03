import {
  BrainCircuit,
  LayoutDashboard,
  Menu,
  ReceiptText,
  Settings,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transaksi", icon: ReceiptText },
  { to: "/budget", label: "Budget", icon: WalletCards },
  { to: "/analytics", label: "Insight", icon: BrainCircuit },
  { to: "/settings", label: "Settings", icon: Settings },
];

function NavItem({ item, onClick }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === "/"}
      onClick={onClick}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition",
          isActive
            ? "bg-finance-teal text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-100 hover:text-ink",
        ].join(" ")
      }
    >
      <Icon size={18} />
      <span>{item.label}</span>
    </NavLink>
  );
}

function Sidebar({ onNavigate }) {
  return (
    <aside className="flex h-full flex-col border-r border-slate-200 bg-white px-4 py-5">
      <div className="mb-8">
        <div className="text-lg font-black text-ink">Finance AI</div>
        <div className="mt-1 text-xs font-medium text-slate-500">Personal Finance Tracker</div>
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => (
          <NavItem key={item.to} item={item} onClick={onNavigate} />
        ))}
      </nav>
      <div className="mt-auto rounded-lg border border-slate-200 bg-surface p-3 text-xs text-slate-600">
        <div className="font-bold text-ink">Status API</div>
        <div className="mt-1">FastAPI + SQLite</div>
      </div>
    </aside>
  );
}

export default function Layout() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface text-ink">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-72">
        <Sidebar />
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Tutup menu"
            onClick={() => setIsOpen(false)}
          />
          <div className="relative h-full w-72 max-w-[85vw]">
            <Sidebar onNavigate={() => setIsOpen(false)} />
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:ml-72 lg:px-8">
        <button
          type="button"
          className="icon-button lg:hidden"
          aria-label={isOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setIsOpen((value) => !value)}
        >
          {isOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <div>
          <div className="text-sm font-bold text-ink">AI Personal Finance Tracker</div>
          <div className="text-xs text-slate-500">Dashboard keuangan pribadi</div>
        </div>
        <div className="hidden rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 sm:block">
          Online
        </div>
      </header>

      <main className="lg:ml-72">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
