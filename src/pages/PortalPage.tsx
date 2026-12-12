import React from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, CreditCard, QrCode, Store, UtensilsCrossed } from 'lucide-react';
import { usePosStore } from '../context/PosStoreContext';
import { StatusBadge } from '../components/ui/StatusBadge';

export const PortalPage: React.FC = () => {
  const { state } = usePosStore();
  const { restaurant, tables } = state;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-md border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded bg-purple-700 text-white">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{restaurant.name}</h1>
              <p className="text-sm text-gray-500">{restaurant.address}</p>
            </div>
          </div>
          {restaurant.description && (
            <p className="mt-3 text-sm text-gray-600">{restaurant.description}</p>
          )}
        </div>

        <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Staff Workspaces
        </h2>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <Link
            to="/owner"
            className="rounded-md border border-gray-200 bg-white p-4 hover:border-purple-600"
          >
            <div className="flex items-center gap-2.5 text-purple-700">
              <Store className="h-5 w-5" />
              <h3 className="font-semibold text-gray-900">Owner Dashboard</h3>
            </div>
            <p className="mt-1.5 text-sm text-gray-600">
              Menu, categories, tables & QR codes, staff, reports, and settings.
            </p>
          </Link>

          <Link
            to="/cashier"
            className="rounded-md border border-gray-200 bg-white p-4 hover:border-purple-600"
          >
            <div className="flex items-center gap-2.5 text-purple-700">
              <CreditCard className="h-5 w-5" />
              <h3 className="font-semibold text-gray-900">Cashier Dashboard</h3>
            </div>
            <p className="mt-1.5 text-sm text-gray-600">
              Approve orders, manage tables, mark served, process cash payments & receipts.
            </p>
          </Link>

          <Link
            to="/kitchen"
            className="rounded-md border border-gray-200 bg-white p-4 hover:border-purple-600"
          >
            <div className="flex items-center gap-2.5 text-purple-700">
              <ChefHat className="h-5 w-5" />
              <h3 className="font-semibold text-gray-900">Kitchen Display</h3>
            </div>
            <p className="mt-1.5 text-sm text-gray-600">
              View accepted orders, mark orders Preparing and Ready for pickup.
            </p>
          </Link>
        </div>

        <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Customer Table QR Menus
        </h2>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
          {tables
            .filter((t) => t.isActive)
            .map((table) => (
              <Link
                key={table.id}
                to={`/menu/${table.id}`}
                className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 hover:border-purple-600"
              >
                <div className="flex items-center gap-2.5">
                  <QrCode className="h-4 w-4 text-purple-700" />
                  <span className="text-sm font-medium text-gray-900">{table.name}</span>
                </div>
                <StatusBadge status={table.status} />
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
};
