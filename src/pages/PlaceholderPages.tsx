import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePosStore } from '../context/PosStoreContext';
import { StatusBadge } from '../components/ui/StatusBadge';
import { calculateSessionBill, formatCurrency } from '../utils/calculations';

const PhaseShell: React.FC<{
  title: string;
  phase: string;
  children?: React.ReactNode;
}> = ({ title, phase, children }) => (
  <div className="min-h-screen bg-gray-50 p-6">
    <div className="mx-auto max-w-4xl rounded-md border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-700">
            {phase}
          </span>
          <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Portal
        </Link>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  </div>
);

export const OwnerPlaceholder: React.FC = () => {
  const { state } = usePosStore();
  return (
    <PhaseShell title="Owner Dashboard" phase="Ready for Phase 2">
      <p className="text-sm text-gray-700">
        Store connected for <strong>{state.restaurant.name}</strong> —{' '}
        {state.categories.length} categories, {state.menuItems.length} menu items,{' '}
        {state.tables.length} tables, {state.staff.length} staff members.
      </p>
    </PhaseShell>
  );
};

export const CashierPlaceholder: React.FC = () => {
  const { state } = usePosStore();
  const pendingCount = state.orders.filter((o) => o.status === 'Pending Approval').length;
  const activeSessions = state.sessions.filter((s) => s.status === 'Active');

  return (
    <PhaseShell title="Cashier Dashboard" phase="Ready for Phase 4">
      <p className="text-sm text-gray-700">
        Store connected: <strong>{pendingCount}</strong> pending order(s),{' '}
        <strong>{activeSessions.length}</strong> active dining session(s).
      </p>
      <div className="mt-4 space-y-2">
        {activeSessions.map((session) => {
          const orders = state.orders.filter((o) => o.sessionId === session.id);
          const bill = calculateSessionBill(orders, state.restaurant);
          return (
            <div
              key={session.id}
              className="flex items-center justify-between rounded border border-gray-200 px-4 py-2.5 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="font-semibold text-gray-900">{session.tableName}</span>
                <span className="text-gray-500">{session.reference}</span>
                <StatusBadge status={session.paymentStatus} />
              </div>
              <span className="font-semibold text-gray-900">
                {formatCurrency(bill.total, state.restaurant.currency)}
              </span>
            </div>
          );
        })}
      </div>
    </PhaseShell>
  );
};

export const KitchenPlaceholder: React.FC = () => {
  const { state } = usePosStore();
  const kitchenOrders = state.orders.filter((o) =>
    ['Accepted', 'Preparing', 'Ready'].includes(o.status)
  );
  return (
    <PhaseShell title="Kitchen Display" phase="Ready for Phase 5">
      <p className="text-sm text-gray-700">
        Store connected: <strong>{kitchenOrders.length}</strong> active kitchen order(s).
      </p>
    </PhaseShell>
  );
};

export const CustomerMenuPlaceholder: React.FC = () => {
  const { tableId } = useParams<{ tableId: string }>();
  const { state } = usePosStore();
  const table = state.tables.find((t) => t.id === tableId);

  return (
    <PhaseShell
      title={table ? `${state.restaurant.name} — ${table.name}` : 'Table Not Found'}
      phase="Ready for Phase 3"
    >
      {table ? (
        <div className="flex items-center gap-3 text-sm text-gray-700">
          <span>Table Status:</span>
          <StatusBadge status={table.status} />
          <span>• {state.menuItems.filter((m) => m.isAvailable).length} available items</span>
        </div>
      ) : (
        <p className="text-sm text-red-600">No table found for ID "{tableId}".</p>
      )}
    </PhaseShell>
  );
};
