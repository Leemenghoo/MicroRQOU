import React from 'react';
import { Link } from 'react-router-dom';
import { usePosStore } from '../../context/PosStoreContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatCurrency, formatTime } from '../../utils/calculations';

export const CashierOverviewPage: React.FC = () => {
  const { state } = usePosStore();
  const { orders, tables, sessions, restaurant } = state;

  const pendingOrders = orders.filter((o) => o.status === 'Pending Approval');
  const preparingCount = orders.filter(
    (o) => o.status === 'Accepted' || o.status === 'Preparing'
  ).length;
  const readyOrders = orders.filter((o) => o.status === 'Ready');
  const occupiedTables = tables.filter((t) => t.isActive && t.status === 'Occupied');
  const unpaidActiveSessions = sessions.filter(
    (s) => s.status === 'Active' && s.paymentStatus === 'Unpaid'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Cashier Overview</h1>
        <p className="mt-0.5 text-sm text-gray-600">
          Live summary of incoming orders, kitchen progress, deliveries, and tables.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Link
          to="/cashier/incoming"
          className="rounded-md border border-gray-200 bg-white p-4 hover:border-purple-600"
        >
          <p className="text-xs font-medium uppercase text-gray-500">Pending Orders</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">
            {pendingOrders.length}
          </p>
        </Link>

        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">Preparing</p>
          <p className="mt-1 text-2xl font-bold text-purple-700">{preparingCount}</p>
        </div>

        <Link
          to="/cashier/ready"
          className="rounded-md border border-gray-200 bg-white p-4 hover:border-purple-600"
        >
          <p className="text-xs font-medium uppercase text-gray-500">Ready to Serve</p>
          <p className="mt-1 text-2xl font-bold text-green-600">{readyOrders.length}</p>
        </Link>

        <Link
          to="/cashier/tables"
          className="rounded-md border border-gray-200 bg-white p-4 hover:border-purple-600"
        >
          <p className="text-xs font-medium uppercase text-gray-500">Occupied Tables</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {occupiedTables.length}
          </p>
        </Link>

        <Link
          to="/cashier/bills"
          className="rounded-md border border-gray-200 bg-white p-4 hover:border-purple-600"
        >
          <p className="text-xs font-medium uppercase text-gray-500">Payment Due</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {unpaidActiveSessions.length}
          </p>
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Pending Orders Preview */}
        <div className="rounded-md border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Incoming Orders ({pendingOrders.length})
            </h2>
            <Link
              to="/cashier/incoming"
              className="text-xs font-medium text-purple-700 hover:underline"
            >
              Review all
            </Link>
          </div>
          <div className="divide-y divide-gray-200">
            {pendingOrders.slice(0, 4).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-gray-900">
                    {order.reference} — {order.tableName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {order.items.length} item(s) • {formatTime(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(order.subtotal, restaurant.currency)}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
            {pendingOrders.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-gray-500">
                No pending orders right now.
              </p>
            )}
          </div>
        </div>

        {/* Ready for Delivery Preview */}
        <div className="rounded-md border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Ready for Delivery ({readyOrders.length})
            </h2>
            <Link
              to="/cashier/ready"
              className="text-xs font-medium text-purple-700 hover:underline"
            >
              Manage deliveries
            </Link>
          </div>
          <div className="divide-y divide-gray-200">
            {readyOrders.slice(0, 4).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-gray-900">
                    {order.reference} — {order.tableName}
                  </p>
                  <p className="text-xs text-gray-500">
                    Ready at {formatTime(order.readyAt)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
            ))}
            {readyOrders.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-gray-500">
                No orders waiting for delivery.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
