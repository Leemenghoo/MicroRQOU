import React, { useMemo, useState } from 'react';
import { usePosStore } from '../../context/PosStoreContext';
import { formatCurrency, formatDateTime } from '../../utils/calculations';

export const OwnerReportsPage: React.FC = () => {
  const { state } = usePosStore();
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );

  const summary = useMemo(() => {
    const dayOrders = state.orders.filter(
      (o) => o.createdAt.slice(0, 10) === selectedDate
    );
    const dayPayments = state.payments.filter(
      (p) => p.paidAt.slice(0, 10) === selectedDate
    );
    const dayClosedSessions = state.sessions.filter(
      (s) =>
        s.status === 'Closed' &&
        (s.closedAt ?? s.startedAt).slice(0, 10) === selectedDate
    );
    const recordedRevenue = dayPayments.reduce((sum, p) => sum + p.amountDue, 0);

    return {
      orderCount: dayOrders.length,
      closedSessionCount: dayClosedSessions.length,
      recordedRevenue,
      dayPayments,
    };
  }, [state.orders, state.payments, state.sessions, selectedDate]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-900">Daily Reports</h1>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-purple-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">Orders Submitted</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{summary.orderCount}</p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">
            Completed Dining Sessions
          </p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {summary.closedSessionCount}
          </p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-500">
            Recorded Revenue
          </p>
          <p className="mt-1 text-2xl font-bold text-purple-700">
            {formatCurrency(summary.recordedRevenue, state.restaurant.currency)}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">
            Payment History ({selectedDate})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-2.5">Payment Time</th>
                <th className="px-4 py-2.5">Session</th>
                <th className="px-4 py-2.5">Method</th>
                <th className="px-4 py-2.5">Cashier</th>
                <th className="px-4 py-2.5">Amount Due</th>
                <th className="px-4 py-2.5">Received</th>
                <th className="px-4 py-2.5">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {summary.dayPayments.map((payment) => {
                const session = state.sessions.find((s) => s.id === payment.sessionId);
                return (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-2.5 text-gray-600">
                      {formatDateTime(payment.paidAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-gray-900">
                      {session?.reference ?? payment.sessionId} ({session?.tableName ?? '—'})
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-gray-700">
                      {payment.method}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-gray-700">
                      {payment.cashierName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-gray-900">
                      {formatCurrency(payment.amountDue, state.restaurant.currency)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-gray-700">
                      {formatCurrency(payment.amountReceived, state.restaurant.currency)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-gray-700">
                      {formatCurrency(payment.changeDue, state.restaurant.currency)}
                    </td>
                  </tr>
                );
              })}
              {summary.dayPayments.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                    No recorded payments for {selectedDate}.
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
