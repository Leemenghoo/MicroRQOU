import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Lock, Receipt as ReceiptIcon } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ReceiptModal } from '../../components/cashier/ReceiptModal';
import type { Receipt } from '../../types/pos';
import {
  calculateSessionBill,
  canCloseSession,
  combineBillableItems,
  formatCurrency,
  formatTime,
  roundMoney,
} from '../../utils/calculations';

export const CashierBillsPage: React.FC = () => {
  const { state, recordCashPayment, closeDiningSession } = usePosStore();
  const { cashierName } = useOutletContext<{ cashierName: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeSessions = useMemo(
    () => state.sessions.filter((s) => s.status === 'Active'),
    [state.sessions]
  );

  const paramSessionId = searchParams.get('sessionId');
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    paramSessionId ?? activeSessions[0]?.id ?? ''
  );

  useEffect(() => {
    if (paramSessionId && activeSessions.some((s) => s.id === paramSessionId)) {
      setSelectedSessionId(paramSessionId);
    } else if (
      !activeSessions.some((s) => s.id === selectedSessionId) &&
      activeSessions[0]
    ) {
      setSelectedSessionId(activeSessions[0].id);
    }
  }, [paramSessionId, activeSessions, selectedSessionId]);

  const selectedSession = activeSessions.find((s) => s.id === selectedSessionId);
  const sessionOrders = useMemo(
    () =>
      selectedSession
        ? state.orders.filter((o) => o.sessionId === selectedSession.id)
        : [],
    [state.orders, selectedSession]
  );

  const bill = useMemo(
    () => calculateSessionBill(sessionOrders, state.restaurant),
    [sessionOrders, state.restaurant]
  );
  const combinedItems = useMemo(
    () => combineBillableItems(sessionOrders),
    [sessionOrders]
  );
  const closeCheck = useMemo(
    () =>
      selectedSession
        ? canCloseSession(sessionOrders, selectedSession.paymentStatus)
        : { allowed: false, reasons: [] },
    [sessionOrders, selectedSession]
  );

  const [amountReceivedInput, setAmountReceivedInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeReceipt, setActiveReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    setAmountReceivedInput(bill.total > 0 ? String(bill.total) : '');
    setErrorMsg('');
    setSuccessMsg('');
  }, [selectedSessionId, bill.total]);

  useEffect(() => {
    if (!errorMsg) return;
    const timer = setTimeout(() => setErrorMsg(''), 3500);
    return () => clearTimeout(timer);
  }, [errorMsg]);

  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(''), 3500);
    return () => clearTimeout(timer);
  }, [successMsg]);

  const receivedNum = Number(amountReceivedInput) || 0;
  const changePreview =
    receivedNum >= bill.total ? roundMoney(receivedNum - bill.total) : 0;

  const sessionReceipt = selectedSession
    ? state.receipts.find((r) => r.sessionId === selectedSession.id) ?? null
    : null;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;
    setErrorMsg('');
    setSuccessMsg('');
    const res = recordCashPayment(selectedSession.id, receivedNum, cashierName);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Failed to record payment.');
      return;
    }
    setSuccessMsg('Cash payment recorded and receipt generated.');
    if (res.receipt) {
      setActiveReceipt(res.receipt);
    }
  };

  const handleCloseSession = () => {
    if (!selectedSession) return;
    setErrorMsg('');
    setSuccessMsg('');
    const res = closeDiningSession(selectedSession.id);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Cannot close session.');
      return;
    }
    setSuccessMsg(`${selectedSession.tableName} session closed and table released.`);
    setSearchParams({});
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Bills & Payments</h1>
      </div>

      {activeSessions.length === 0 ? (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No active dining sessions right now.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Active Sessions Selector */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Active Sessions ({activeSessions.length})
            </h2>
            {activeSessions.map((session) => {
              const sOrders = state.orders.filter((o) => o.sessionId === session.id);
              const sBill = calculateSessionBill(sOrders, state.restaurant);
              const isSelected = session.id === selectedSession?.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => {
                    setSelectedSessionId(session.id);
                    setSearchParams({ sessionId: session.id });
                  }}
                  className={`w-full rounded-md border p-3.5 text-left ${
                    isSelected
                      ? 'border-purple-700 bg-purple-50'
                      : 'border-gray-200 bg-white hover:border-purple-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{session.tableName}</span>
                    <StatusBadge status={session.paymentStatus} />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-gray-600">
                    <span>
                      {session.reference} • {sOrders.length} order(s)
                    </span>
                    <span className="font-bold text-gray-900">
                      {formatCurrency(sBill.total, state.restaurant.currency)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Session Bill Details */}
          {selectedSession && (
            <div className="lg:col-span-2 space-y-4">
              {errorMsg && (
                <div className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded bg-red-600 px-4 py-2.5 text-sm text-white shadow-sm">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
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
              {successMsg && (
                <div className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded bg-green-600 px-4 py-2.5 text-sm text-white shadow-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{successMsg}</span>
                  <button
                    type="button"
                    onClick={() => setSuccessMsg('')}
                    className="font-semibold underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="rounded-md border border-gray-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {selectedSession.tableName} — Combined Bill
                    </h2>
                    <p className="text-xs text-gray-500">
                      Session {selectedSession.reference} • Started at{' '}
                      {formatTime(selectedSession.startedAt)}
                    </p>
                  </div>
                  <StatusBadge status={selectedSession.paymentStatus} />
                </div>

                {/* Orders in Session Summary */}
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-500">
                    Orders in Session
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sessionOrders.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center gap-1.5 rounded border border-gray-200 px-2.5 py-1 text-xs"
                      >
                        <span className="font-semibold text-gray-900">{o.reference}</span>
                        <StatusBadge status={o.status} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Combined Billable Items */}
                <div className="border-t border-gray-200 pt-3">
                  <h3 className="text-xs font-semibold uppercase text-gray-500">
                    Billable Items
                  </h3>
                  <ul className="mt-2 divide-y divide-gray-200 text-sm">
                    {combinedItems.map((item, idx) => (
                      <li
                        key={`${item.id}-${idx}`}
                        className="flex justify-between py-2 text-gray-800"
                      >
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-medium text-gray-900">
                          {formatCurrency(
                            item.unitPrice * item.quantity,
                            state.restaurant.currency
                          )}
                        </span>
                      </li>
                    ))}
                    {combinedItems.length === 0 && (
                      <li className="py-3 text-center text-gray-500">
                        No billable items in this session.
                      </li>
                    )}
                  </ul>
                </div>

                {/* Breakdown */}
                <div className="space-y-1.5 border-t border-gray-200 pt-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatCurrency(bill.subtotal, state.restaurant.currency)}</span>
                  </div>
                  {state.restaurant.serviceChargeEnabled && (
                    <div className="flex justify-between text-gray-600">
                      <span>
                        Service Charge ({state.restaurant.serviceChargeRate}%)
                      </span>
                      <span>
                        {formatCurrency(
                          bill.serviceChargeAmount,
                          state.restaurant.currency
                        )}
                      </span>
                    </div>
                  )}
                  {state.restaurant.taxEnabled && (
                    <div className="flex justify-between text-gray-600">
                      <span>
                        Tax ({state.restaurant.taxRate}%
                        {state.restaurant.serviceChargeEnabled &&
                        state.restaurant.isServiceChargeTaxable
                          ? ' on Subtotal + Service'
                          : ''}
                        )
                      </span>
                      <span>
                        {formatCurrency(bill.taxAmount, state.restaurant.currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
                    <span>Final Total</span>
                    <span className="text-purple-700">
                      {formatCurrency(bill.total, state.restaurant.currency)}
                    </span>
                  </div>
                </div>

                {/* Cash Payment Form or Paid Actions */}
                {selectedSession.paymentStatus === 'Unpaid' ? (
                  <form
                    onSubmit={handlePay}
                    className="space-y-3 border-t border-gray-200 pt-4"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase text-gray-600">
                          Payment Method
                        </label>
                        <input
                          type="text"
                          disabled
                          value="Cash"
                          className="mt-1 w-full rounded border border-gray-300 bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase text-gray-600">
                          Cash Received ({state.restaurant.currency})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          value={amountReceivedInput}
                          onChange={(e) => setAmountReceivedInput(e.target.value)}
                          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-purple-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded border border-gray-200 bg-gray-50 px-3 py-2 text-sm">
                      <span className="text-gray-600">Change Due</span>
                      <span className="font-bold text-gray-900">
                        {formatCurrency(changePreview, state.restaurant.currency)}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={combinedItems.length === 0}
                      className="w-full rounded bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:bg-gray-300"
                    >
                      Record Cash Payment & Issue Receipt
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3 border-t border-gray-200 pt-4">
                    {!closeCheck.allowed && (
                      <div className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                        <strong>Cannot close session yet:</strong>{' '}
                        {closeCheck.reasons.join(' ')}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {sessionReceipt && (
                        <button
                          type="button"
                          onClick={() => setActiveReceipt(sessionReceipt)}
                          className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <ReceiptIcon className="h-4 w-4" />
                          View Receipt ({sessionReceipt.reference})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCloseSession}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                      >
                        <Lock className="h-4 w-4" />
                        Close Dining Session & Release Table
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <ReceiptModal
        receipt={activeReceipt}
        restaurant={state.restaurant}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
};
