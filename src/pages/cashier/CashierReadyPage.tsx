import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { usePosStore } from '../../context/PosStoreContext';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { Order } from '../../types/pos';
import { formatTime } from '../../utils/calculations';

export const CashierReadyPage: React.FC = () => {
  const { state, markOrderServed, cancelOrder } = usePosStore();
  const { cashierName } = useOutletContext<{ cashierName: string }>();

  const readyOrders = state.orders.filter((o) => o.status === 'Ready');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!errorMsg) return;
    const timer = setTimeout(() => setErrorMsg(''), 3500);
    return () => clearTimeout(timer);
  }, [errorMsg]);

  // Cancel modal
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const handleMarkServed = (orderId: string) => {
    setErrorMsg('');
    const res = markOrderServed(orderId);
    if (!res.ok && res.error) setErrorMsg(res.error);
  };

  const handleConfirmCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setErrorMsg('');
    const res = cancelOrder(cancelTarget.id, cancelReason, cashierName);
    if (!res.ok && res.error) {
      setErrorMsg(res.error);
    } else {
      setCancelTarget(null);
      setCancelReason('');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Ready for Delivery ({readyOrders.length})
        </h1>
      </div>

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

      <div className="grid gap-4 md:grid-cols-2">
        {readyOrders.map((order) => (
          <div
            key={order.id}
            className="flex flex-col justify-between rounded-md border border-green-600 bg-white p-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2 border-b border-gray-200 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-gray-900">
                      {order.reference}
                    </span>
                    <span className="rounded bg-purple-700 px-2 py-0.5 text-xs font-medium text-white">
                      {order.tableName}
                    </span>
                    {order.editedByCashier && (
                      <StatusBadge status="Edited" label="Edited by Cashier" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Marked Ready at {formatTime(order.readyAt)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <ul className="mt-3 space-y-1.5 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="text-gray-800">
                    <span className="font-medium">
                      {item.quantity}x {item.name}
                    </span>
                    {item.instructions && (
                      <p className="text-xs text-gray-500">
                        Note: {item.instructions}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex gap-2 border-t border-gray-200 pt-3">
              <button
                type="button"
                onClick={() => handleMarkServed(order.id)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark as Served
              </button>
              <button
                type="button"
                onClick={() => {
                  setCancelTarget(order);
                  setCancelReason('');
                  setErrorMsg('');
                }}
                className="inline-flex items-center justify-center gap-1 rounded border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <XCircle className="h-4 w-4 text-red-600" />
                Cancel
              </button>
            </div>
          </div>
        ))}
      </div>

      {readyOrders.length === 0 && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No orders are currently waiting for delivery.
        </div>
      )}

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={cancelTarget ? `Cancel ${cancelTarget.reference}` : 'Cancel Order'}
        subtitle={`Recorded by: ${cashierName}`}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmCancel} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Cancellation Reason (required)
            </label>
            <textarea
              required
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Customer left before delivery, dropped dish..."
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => setCancelTarget(null)}
              className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Keep Order
            </button>
            <button
              type="submit"
              className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Confirm Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
