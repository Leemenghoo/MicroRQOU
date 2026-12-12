import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { OrderStatus } from '../../types/pos';
import { formatCurrency, formatDateTime } from '../../utils/calculations';

const STATUS_FILTERS: Array<'All' | OrderStatus> = [
  'All',
  'Pending Approval',
  'Accepted',
  'Preparing',
  'Ready',
  'Served',
  'Rejected',
  'Cancelled',
];

export const CashierOrderHistoryPage: React.FC = () => {
  const { state } = usePosStore();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const matchesSearch =
        !q ||
        order.reference.toLowerCase().includes(q) ||
        order.tableName.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [state.orders, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Order History</h1>
        <p className="mt-0.5 text-sm text-gray-600">
          Review all orders across active and closed dining sessions.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-white p-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded px-2.5 py-1 text-xs font-medium ${
                statusFilter === st
                  ? 'bg-purple-700 text-white'
                  : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ref or table..."
            className="w-full rounded border border-gray-300 py-1.5 pl-8 pr-3 text-sm focus:border-purple-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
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
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    <div>{order.reference}</div>
                    {order.editedByCashier && (
                      <StatusBadge
                        status="Edited"
                        label="Edited by Cashier"
                        className="mt-1"
                      />
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{order.tableName}</td>
                  <td className="px-4 py-3 text-gray-700">
                    <div>
                      {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </div>
                    {order.rejectionReason && (
                      <p className="mt-1 text-xs text-red-600">
                        Rejected: {order.rejectionReason}
                      </p>
                    )}
                    {order.cancellationReason && (
                      <p className="mt-1 text-xs text-gray-600">
                        Cancelled ({order.cancelledBy}): {order.cancellationReason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {formatCurrency(order.subtotal, state.restaurant.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {formatDateTime(order.createdAt)}
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                    No orders found.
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
