import React, { useEffect, useState } from 'react';
import { Check, Minus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { Order, OrderItem } from '../../types/pos';
import {
  calculateOrderSubtotal,
  formatCurrency,
  formatTime,
} from '../../utils/calculations';

export const CashierIncomingPage: React.FC = () => {
  const { state, approveOrder, rejectOrder, editAndApproveOrder } = usePosStore();
  const { orders, restaurant } = state;

  const pendingOrders = orders.filter((o) => o.status === 'Pending Approval');

  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!actionError) return;
    const timer = setTimeout(() => setActionError(''), 3500);
    return () => clearTimeout(timer);
  }, [actionError]);

  // Reject modal
  const [rejectTarget, setRejectTarget] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Edit & Approve modal
  const [editTarget, setEditTarget] = useState<Order | null>(null);
  const [editItems, setEditItems] = useState<OrderItem[]>([]);

  const handleApprove = (orderId: string) => {
    setActionError('');
    const res = approveOrder(orderId);
    if (!res.ok && res.error) setActionError(res.error);
  };

  const openReject = (order: Order) => {
    setRejectTarget(order);
    setRejectReason('');
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setActionError('');
    const res = rejectOrder(rejectTarget.id, rejectReason);
    if (!res.ok && res.error) {
      setActionError(res.error);
    } else {
      setRejectTarget(null);
    }
  };

  const openEdit = (order: Order) => {
    setEditTarget(order);
    setEditItems(order.items.map((i) => ({ ...i })));
    setActionError('');
  };

  const updateEditQty = (itemId: string, delta: number) => {
    setEditItems((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeEditItem = (itemId: string) => {
    setEditItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const handleConfirmEditApprove = () => {
    if (!editTarget) return;
    setActionError('');
    const res = editAndApproveOrder(editTarget.id, editItems);
    if (!res.ok && res.error) {
      setActionError(res.error);
    } else {
      setEditTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Incoming Orders ({pendingOrders.length})
        </h1>
      </div>

      {actionError && (
        <div className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded bg-red-600 px-4 py-2.5 text-sm text-white shadow-sm">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {pendingOrders.map((order) => (
          <div
            key={order.id}
            className="flex flex-col justify-between rounded-md border border-amber-400 bg-white p-4"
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
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Submitted at {formatTime(order.createdAt)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <ul className="mt-3 space-y-2 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2">
                    <div>
                      <span className="font-medium text-gray-900">
                        {item.quantity}x {item.name}
                      </span>
                      {item.instructions && (
                        <p className="text-xs text-amber-800">
                          Note: {item.instructions}
                        </p>
                      )}
                    </div>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(
                        item.unitPrice * item.quantity,
                        restaurant.currency
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 border-t border-gray-200 pt-3 space-y-3">
              <div className="flex items-center justify-between text-sm font-bold text-gray-900">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal, restaurant.currency)}</span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleApprove(order.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-purple-700 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-800"
                >
                  <Check className="h-4 w-4" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(order)}
                  className="inline-flex items-center justify-center gap-1 rounded border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit & Approve
                </button>
                <button
                  type="button"
                  onClick={() => openReject(order)}
                  className="inline-flex items-center justify-center gap-1 rounded bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <X className="h-4 w-4" />
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {pendingOrders.length === 0 && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          All incoming orders have been processed.
        </div>
      )}

      {/* Reject Order Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={rejectTarget ? `Reject ${rejectTarget.reference}` : 'Reject Order'}
        subtitle={rejectTarget?.tableName}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Rejection Reason (optional)
            </label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Out of stock for tonight, kitchen closing soon..."
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Confirm Reject
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit & Approve Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={editTarget ? `Edit & Approve ${editTarget.reference}` : 'Edit Order'}
        subtitle="Changes will mark the order as Edited by Cashier and send it to the kitchen."
        maxWidthClass="max-w-md"
      >
        {editTarget && (
          <div className="space-y-4">
            <div className="divide-y divide-gray-200">
              {editItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(item.unitPrice, restaurant.currency)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateEditQty(item.id, -1)}
                      className="rounded border border-gray-300 p-1 text-gray-700 hover:bg-gray-50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateEditQty(item.id, 1)}
                      className="rounded border border-gray-300 p-1 text-gray-700 hover:bg-gray-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEditItem(item.id)}
                      className="ml-1 rounded p-1 text-gray-400 hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              {editItems.length === 0 && (
                <p className="py-4 text-center text-sm text-red-600">
                  No items left. Reject the order instead if all items are unavailable.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 pt-3 text-sm font-bold text-gray-900">
              <span>Updated Subtotal</span>
              <span>
                {formatCurrency(
                  calculateOrderSubtotal(editItems),
                  restaurant.currency
                )}
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={editItems.length === 0}
                onClick={handleConfirmEditApprove}
                className="rounded bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800 disabled:bg-gray-300"
              >
                Save & Approve
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
