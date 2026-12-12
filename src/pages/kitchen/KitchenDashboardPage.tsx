import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChefHat, Check, Flame } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { Order } from '../../types/pos';
import { formatTime } from '../../utils/calculations';

type KitchenTab = 'all' | 'Accepted' | 'Preparing' | 'Ready';

export const KitchenDashboardPage: React.FC = () => {
  const { state, markOrderPreparing, markOrderReady } = usePosStore();
  const [activeTab, setActiveTab] = useState<KitchenTab>('all');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!errorMsg) return;
    const timer = setTimeout(() => setErrorMsg(''), 3500);
    return () => clearTimeout(timer);
  }, [errorMsg]);

  const acceptedOrders = useMemo(
    () =>
      state.orders
        .filter((o) => o.status === 'Accepted')
        .sort((a, b) => (a.acceptedAt ?? a.createdAt).localeCompare(b.acceptedAt ?? b.createdAt)),
    [state.orders]
  );

  const preparingOrders = useMemo(
    () =>
      state.orders
        .filter((o) => o.status === 'Preparing')
        .sort((a, b) => (a.acceptedAt ?? a.createdAt).localeCompare(b.acceptedAt ?? b.createdAt)),
    [state.orders]
  );

  const readyOrders = useMemo(
    () =>
      state.orders
        .filter((o) => o.status === 'Ready')
        .sort((a, b) => (b.readyAt ?? b.createdAt).localeCompare(a.readyAt ?? a.createdAt)),
    [state.orders]
  );

  const handleStartPreparing = (orderId: string) => {
    setErrorMsg('');
    const res = markOrderPreparing(orderId);
    if (!res.ok && res.error) setErrorMsg(res.error);
  };

  const handleMarkReady = (orderId: string) => {
    setErrorMsg('');
    const res = markOrderReady(orderId);
    if (!res.ok && res.error) setErrorMsg(res.error);
  };

  const renderOrderCard = (order: Order) => {
    const borderColor =
      order.status === 'Accepted'
        ? 'border-purple-700'
        : order.status === 'Preparing'
          ? 'border-purple-900'
          : 'border-green-600';

    return (
      <div
        key={order.id}
        className={`flex flex-col justify-between rounded-md border-2 ${borderColor} bg-white p-4`}
      >
        <div>
          <div className="flex items-start justify-between gap-2 border-b border-gray-200 pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-bold text-gray-900">
                  {order.reference}
                </span>
                <span className="rounded bg-purple-700 px-2.5 py-0.5 text-xs font-bold text-white">
                  {order.tableName}
                </span>
                {order.editedByCashier && (
                  <StatusBadge status="Edited" label="Edited by Cashier" />
                )}
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Accepted at {formatTime(order.acceptedAt)}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <ul className="mt-3 space-y-2.5">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="rounded border border-gray-200 bg-gray-50 px-3 py-2"
              >
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-bold text-purple-700">
                    {item.quantity}x
                  </span>
                  <span className="text-base font-semibold text-gray-900">
                    {item.name}
                  </span>
                </div>
                {item.instructions && (
                  <p className="mt-1 rounded bg-amber-600 px-2 py-1 text-xs font-medium text-white">
                    Note: {item.instructions}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 border-t border-gray-200 pt-3">
          {order.status === 'Accepted' && (
            <button
              type="button"
              onClick={() => handleStartPreparing(order.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
            >
              <Flame className="h-4 w-4" />
              Start Preparing
            </button>
          )}
          {order.status === 'Preparing' && (
            <button
              type="button"
              onClick={() => handleMarkReady(order.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
            >
              <Check className="h-4 w-4" />
              Mark Ready
            </button>
          )}
          {order.status === 'Ready' && (
            <div className="rounded bg-gray-100 px-3 py-2 text-center text-xs font-semibold text-gray-700">
              Ready for pickup at {formatTime(order.readyAt)} — awaiting waiter
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-purple-700 text-white">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                {state.restaurant.name} — Kitchen Display
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded border border-gray-300 bg-white p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`rounded px-2.5 py-1 ${
                  activeTab === 'all'
                    ? 'bg-purple-700 text-white'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Board ({acceptedOrders.length + preparingOrders.length + readyOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Accepted')}
                className={`rounded px-2.5 py-1 ${
                  activeTab === 'Accepted'
                    ? 'bg-purple-700 text-white'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Accepted ({acceptedOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Preparing')}
                className={`rounded px-2.5 py-1 ${
                  activeTab === 'Preparing'
                    ? 'bg-purple-700 text-white'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Preparing ({preparingOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Ready')}
                className={`rounded px-2.5 py-1 ${
                  activeTab === 'Ready'
                    ? 'bg-purple-700 text-white'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Ready ({readyOrders.length})
              </button>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6">
        {errorMsg && (
          <div className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded bg-red-600 px-4 py-2.5 text-sm text-white shadow-sm">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'all' ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Column 1: New / Accepted */}
            <section className="space-y-3">
              <div className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-2.5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-gray-900">
                  New / Accepted
                </h2>
                <span className="rounded bg-purple-700 px-2 py-0.5 text-xs font-bold text-white">
                  {acceptedOrders.length}
                </span>
              </div>
              <div className="space-y-3">
                {acceptedOrders.map(renderOrderCard)}
                {acceptedOrders.length === 0 && (
                  <div className="rounded-md border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">
                    No new accepted orders.
                  </div>
                )}
              </div>
            </section>

            {/* Column 2: Preparing */}
            <section className="space-y-3">
              <div className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-2.5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-gray-900">
                  Preparing
                </h2>
                <span className="rounded bg-purple-900 px-2 py-0.5 text-xs font-bold text-white">
                  {preparingOrders.length}
                </span>
              </div>
              <div className="space-y-3">
                {preparingOrders.map(renderOrderCard)}
                {preparingOrders.length === 0 && (
                  <div className="rounded-md border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">
                    No orders currently preparing.
                  </div>
                )}
              </div>
            </section>

            {/* Column 3: Ready */}
            <section className="space-y-3">
              <div className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-2.5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-gray-900">
                  Ready for Pickup
                </h2>
                <span className="rounded bg-green-600 px-2 py-0.5 text-xs font-bold text-white">
                  {readyOrders.length}
                </span>
              </div>
              <div className="space-y-3">
                {readyOrders.map(renderOrderCard)}
                {readyOrders.length === 0 && (
                  <div className="rounded-md border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">
                    No orders ready for pickup.
                  </div>
                )}
              </div>
            </section>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(activeTab === 'Accepted'
              ? acceptedOrders
              : activeTab === 'Preparing'
                ? preparingOrders
                : readyOrders
            ).map(renderOrderCard)}
            {(activeTab === 'Accepted'
              ? acceptedOrders
              : activeTab === 'Preparing'
                ? preparingOrders
                : readyOrders
            ).length === 0 && (
              <div className="col-span-full rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                No {activeTab.toLowerCase()} orders right now.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
