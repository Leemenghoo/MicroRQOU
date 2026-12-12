import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  BellRing,
  CheckSquare,
  ChevronDown,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu as MenuIcon,
  Receipt,
  Table2,
  X,
} from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';

export const CashierLayout: React.FC = () => {
  const { state } = usePosStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pendingCount = state.orders.filter(
    (o) => o.status === 'Pending Approval'
  ).length;
  const readyCount = state.orders.filter((o) => o.status === 'Ready').length;

  const activeCashiers = state.staff.filter(
    (s) => s.isActive && (s.role === 'Cashier' || s.role === 'Owner')
  );
  const [cashierName, setCashierName] = useState(
    activeCashiers.find((c) => c.role === 'Cashier')?.name ??
      activeCashiers[0]?.name ??
      'Cashier'
  );

  const navItems = [
    { to: '/cashier', label: 'Overview', icon: LayoutDashboard, end: true, badge: 0 },
    {
      to: '/cashier/incoming',
      label: 'Incoming Orders',
      icon: BellRing,
      end: false,
      badge: pendingCount,
    },
    { to: '/cashier/tables', label: 'Active Tables', icon: Table2, end: false, badge: 0 },
    {
      to: '/cashier/ready',
      label: 'Ready for Delivery',
      icon: CheckSquare,
      end: false,
      badge: readyCount,
    },
    {
      to: '/cashier/bills',
      label: 'Bills & Payments',
      icon: CreditCard,
      end: false,
      badge: 0,
    },
    { to: '/cashier/receipts', label: 'Receipts', icon: Receipt, end: false, badge: 0 },
    {
      to: '/cashier/orders',
      label: 'Order History',
      icon: ClipboardList,
      end: false,
      badge: 0,
    },
  ];

  const navContent = (
    <div className="flex h-full flex-col justify-between border-r border-gray-200 bg-white">
      <div>
        <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-4">
          {state.restaurant.logoUrl ? (
            <img
              src={state.restaurant.logoUrl}
              alt={state.restaurant.name}
              className="h-9 w-9 rounded border border-gray-200 object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-purple-700 text-sm font-bold text-white">
              {state.restaurant.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">
              {state.restaurant.name}
            </p>
            <p className="text-xs text-gray-500">Cashier POS</p>
          </div>
        </div>

        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-purple-700 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="rounded bg-amber-600 px-1.5 py-0.5 text-xs font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-gray-200 p-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase text-gray-500">
            Operator
          </label>
          <div className="relative mt-1">
            <select
              value={cashierName}
              onChange={(e) => setCashierName(e.target.value)}
              className="w-full appearance-none rounded border border-gray-300 bg-white px-2.5 py-1.5 pr-8 text-xs font-medium text-gray-800 focus:border-purple-600 focus:outline-none"
            >
              {activeCashiers.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} ({c.role})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
          </div>
        </div>

        <Link
          to="/"
          className="flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portal
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="hidden w-60 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {navContent}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64">{navContent}</aside>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="relative z-10 m-3 h-9 w-9 rounded bg-white p-2 text-gray-700"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded border border-gray-300 p-1.5 text-gray-700 hover:bg-gray-50"
              aria-label="Open navigation"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <span className="font-semibold text-gray-900">
              {state.restaurant.name} — Cashier
            </span>
          </div>
          {pendingCount > 0 && (
            <Link
              to="/cashier/incoming"
              className="rounded bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white"
            >
              {pendingCount} Pending
            </Link>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">
            <Outlet context={{ cashierName }} />
          </div>
        </main>
      </div>
    </div>
  );
};
