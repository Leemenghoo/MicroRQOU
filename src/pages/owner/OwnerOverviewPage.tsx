import React from 'react';
import { Link } from 'react-router-dom';
import { usePosStore } from '../../context/PosStoreContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/calculations';

export const OwnerOverviewPage: React.FC = () => {
  const { state } = usePosStore();
  const { restaurant, orders, sessions, tables, payments } = state;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === todayStr);
  const todayPayments = payments.filter((p) => p.paidAt.slice(0, 10) === todayStr);
  const recordedRevenue = todayPayments.reduce((sum, p) => sum + p.amountDue, 0);
  const completedSessions = sessions.filter(
    (s) => s.status === 'Closed' && (s.closedAt ?? s.startedAt).slice(0, 10) === todayStr
  ).length;
  const occupiedTables = tables.filter((t) => t.isActive && t.status === 'Occupied').length;
  const activeTables = tables.filter((t) => t.isActive).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Owner Overview</h1>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">Orders Today</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{todayOrders.length}</p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">Recorded Revenue Today</p>
          <p className="mt-1 text-2xl font-bold text-purple-700">
            {formatCurrency(recordedRevenue, restaurant.currency)}
          </p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">Completed Sessions</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{completedSessions}</p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">Tables Occupied</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {occupiedTables} / {activeTables}
          </p>
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-md border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
          <Link
            to="/owner/orders"
            className="text-xs font-medium text-purple-700 hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-2.5">Order</th>
                <th className="px-4 py-2.5">Table</th>
                <th className="px-4 py-2.5">Items</th>
                <th className="px-4 py-2.5">Subtotal</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-gray-900">
                    {order.reference}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-gray-700">
                    {order.tableName}
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">
                    {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-gray-900">
                    {formatCurrency(order.subtotal, restaurant.currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-gray-500">
                    {formatDateTime(order.createdAt)}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
