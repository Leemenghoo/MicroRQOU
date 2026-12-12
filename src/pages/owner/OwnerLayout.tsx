import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Menu as MenuIcon,
  QrCode,
  Settings,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';

const NAV_ITEMS = [
  { to: '/owner', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/owner/menu', label: 'Menu', icon: UtensilsCrossed, end: false },
  { to: '/owner/categories', label: 'Categories', icon: FolderKanban, end: false },
  { to: '/owner/tables', label: 'Tables & QR Codes', icon: QrCode, end: false },
  { to: '/owner/staff', label: 'Staff', icon: Users, end: false },
  { to: '/owner/orders', label: 'Order History', icon: ClipboardList, end: false },
  { to: '/owner/reports', label: 'Reports', icon: BarChart3, end: false },
  { to: '/owner/settings', label: 'Settings', icon: Settings, end: false },
];

export const OwnerLayout: React.FC = () => {
  const { state } = usePosStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-gray-200">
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
            <p className="text-xs text-gray-500">Owner Portal</p>
          </div>
        </div>

        <nav className="space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-purple-700 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-gray-200 p-3">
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
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {navContent}
      </aside>

      {/* Mobile sidebar drawer */}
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

      {/* Main content */}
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
              {state.restaurant.name} — Owner
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
