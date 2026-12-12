import React, { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, CreditCard, Lock, XCircle } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { Order, RestaurantTable } from '../../types/pos';
import {
  calculateSessionBill,
  canCloseSession,
  formatCurrency,
  formatTime,
} from '../../utils/calculations';

export const CashierTablesPage: React.FC = () => {
  const { state, markOrderServed, cancelOrder, closeDiningSession } = usePosStore();
  const { cashierName } = useOutletContext<{ cashierName: string }>();

  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Cancel modal
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const activeTables = state.tables.filter((t) => t.isActive);
  const selectedTable: RestaurantTable | undefined = activeTables.find(
    (t) => t.id === selectedTableId
  );
  const selectedSession = selectedTable?.activeSessionId
    ? state.sessions.find((s) => s.id === selectedTable.activeSessionId)
    : undefined;
  const selectedOrders = selectedSession
    ? state.orders.filter((o) => o.sessionId === selectedSession.id)
    : [];

  const handleCloseSession = (sessionId: string) => {
    setActionError('');
    const res = closeDiningSession(sessionId);
    if (!res.ok && res.error) {
      setActionError(res.error);
    } else {
      setSelectedTableId(null);
    }
  };

  const handleConfirmCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setActionError('');
    const res = cancelOrder(cancelTarget.id, cancelReason, cashierName);
    if (!res.ok && res.error) {
      setActionError(res.error);
    } else {
      setCancelTarget(null);
      setCancelReason('');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Active Tables</h1>
        <p className="mt-0.5 text-sm text-gray-600">
          Monitor table availability, active dining sessions, and order progress.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activeTables.map((table) => {
          const session = table.activeSessionId
            ? state.sessions.find((s) => s.id === table.activeSessionId)
            : undefined;
          const sessionOrders = session
            ? state.orders.filter((o) => o.sessionId === session.id)
            : [];
          const bill = session
            ? calculateSessionBill(sessionOrders, state.restaurant)
            : null;

          return (
            <div
              key={table.id}
              onClick={() => {
                if (session) {
                  setActionError('');
                  setSelectedTableId(table.id);
                }
              }}
              className={`rounded-md border border-gray-200 bg-white p-4 ${
                session ? 'cursor-pointer hover:border-purple-600' : 'opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{table.name}</h3>
                  <p className="text-xs text-gray-500">
                    {session ? session.reference : 'No active session'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={table.status} />
                  {session && session.paymentStatus === 'Unpaid' && (
                    <span className="rounded bg-amber-600 px-2 py-0.5 text-[11px] font-medium text-white">
                      Payment Due
                    </span>
                  )}
                </div>
              </div>

              {session && bill ? (
                <div className="mt-4 space-y-1 border-t border-gray-200 pt-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Orders</span>
                    <span className="font-medium text-gray-900">
                      {sessionOrders.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Session Total</span>
                    <span className="font-bold text-purple-700">
                      {formatCurrency(bill.total, state.restaurant.currency)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-4 border-t border-gray-200 pt-3 text-xs text-gray-500">
                  Ready for new customers
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Table Session Detail Modal */}
      <Modal
        open={Boolean(selectedTable && selectedSession)}
        onClose={() => setSelectedTableId(null)}
        title={
          selectedTable && selectedSession
            ? `${selectedTable.name} — ${selectedSession.reference}`
            : 'Table Details'
        }
        subtitle={
          selectedSession
            ? `Started at ${formatTime(selectedSession.startedAt)}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedTable && selectedSession && (
          <div className="space-y-4">
            {actionError && (
              <div className="flex items-start gap-2 rounded bg-red-600 px-3.5 py-2.5 text-sm text-white">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-gray-200 bg-gray-50 p-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-gray-700">Payment:</span>
                <StatusBadge status={selectedSession.paymentStatus} />
              </div>
              <div className="text-sm font-bold text-gray-900">
                Combined Total:{' '}
                <span className="text-purple-700">
                  {formatCurrency(
                    calculateSessionBill(selectedOrders, state.restaurant).total,
                    state.restaurant.currency
                  )}
                </span>
              </div>
            </div>

            {/* Session Orders */}
            <div className="space-y-3">
              {selectedOrders.map((order) => {
                const canCancel = ['Accepted', 'Preparing', 'Ready'].includes(
                  order.status
                );
                return (
                  <div
                    key={order.id}
                    className="rounded border border-gray-200 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">
                          {order.reference}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatTime(order.createdAt)}
                        </span>
                        {order.editedByCashier && (
                          <StatusBadge status="Edited" label="Edited by Cashier" />
                        )}
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    <ul className="space-y-1 text-sm">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between text-gray-700"
                        >
                          <span>
                            {item.quantity}x {item.name}
                            {item.instructions && (
                              <span className="ml-1 text-xs text-gray-500">
                                ({item.instructions})
                              </span>
                            )}
                          </span>
                          <span className="font-medium text-gray-900">
                            {formatCurrency(
                              item.unitPrice * item.quantity,
                              state.restaurant.currency
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.cancellationReason && (
                      <p className="text-xs text-gray-600">
                        Cancelled by {order.cancelledBy}: {order.cancellationReason}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-2">
                      <span className="text-xs font-semibold text-gray-700">
                        Subtotal:{' '}
                        {formatCurrency(order.subtotal, state.restaurant.currency)}
                      </span>
                      <div className="flex gap-2">
                        {order.status === 'Ready' && (
                          <button
                            type="button"
                            onClick={() => markOrderServed(order.id)}
                            className="inline-flex items-center gap-1 rounded bg-green-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-green-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Served
                          </button>
                        )}
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => {
                              setCancelTarget(order);
                              setCancelReason('');
                              setActionError('');
                            }}
                            className="inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-gray-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Session Warning if not closable */}
            {(() => {
              const check = canCloseSession(
                selectedOrders,
                selectedSession.paymentStatus
              );
              if (check.allowed) return null;
              return (
                <div className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                  <strong>Before closing this session:</strong>{' '}
                  {check.reasons.join(' ')}
                </div>
              );
            })()}

            <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4">
              {selectedSession.paymentStatus === 'Unpaid' && (
                <Link
                  to={`/cashier/bills?sessionId=${selectedSession.id}`}
                  className="inline-flex items-center gap-1.5 rounded bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800"
                >
                  <CreditCard className="h-4 w-4" />
                  Open Bill & Pay
                </Link>
              )}
              <button
                type="button"
                onClick={() => handleCloseSession(selectedSession.id)}
                className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                <Lock className="h-4 w-4" />
                Close Session
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Order Modal */}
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
              placeholder="e.g. Customer changed mind, kitchen out of ingredient..."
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
