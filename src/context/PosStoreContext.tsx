import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_SEED_DATA } from '../data/seedData';
import type {
  Category,
  DiningSession,
  MenuItem,
  Order,
  OrderItem,
  Payment,
  PosStoreState,
  Receipt,
  RestaurantSettings,
  RestaurantTable,
  StaffMember,
} from '../types/pos';
import {
  calculateOrderSubtotal,
  calculateSessionBill,
  canCloseSession,
  combineBillableItems,
  roundMoney,
} from '../utils/calculations';

const STORAGE_KEY = 'demo_restaurant_pos_v1_1';

function loadStore(): PosStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
      return INITIAL_SEED_DATA;
    }
    return JSON.parse(raw) as PosStoreState;
  } catch {
    return INITIAL_SEED_DATA;
  }
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  order?: Order;
  receipt?: Receipt;
}

interface PosStoreContextValue {
  state: PosStoreState;
  // Owner actions
  updateRestaurantSettings: (patch: Partial<RestaurantSettings>) => void;
  addCategory: (name: string) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  reorderCategory: (id: string, direction: 'up' | 'down') => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => void;
  addTable: (name: string) => void;
  updateTable: (id: string, patch: Partial<Pick<RestaurantTable, 'name' | 'isActive'>>) => ActionResult;
  deleteTable: (id: string) => ActionResult;
  addStaff: (member: Omit<StaffMember, 'id'>) => void;
  updateStaff: (id: string, patch: Partial<StaffMember>) => void;
  // Customer actions
  submitCustomerOrder: (
    tableId: string,
    items: Array<{ menuItemId: string; quantity: number; instructions?: string }>
  ) => ActionResult;
  // Cashier actions
  approveOrder: (orderId: string) => ActionResult;
  rejectOrder: (orderId: string, reason: string) => ActionResult;
  editAndApproveOrder: (orderId: string, updatedItems: OrderItem[]) => ActionResult;
  cancelOrder: (orderId: string, reason: string, cancelledBy: string) => ActionResult;
  markOrderServed: (orderId: string) => ActionResult;
  recordCashPayment: (sessionId: string, amountReceived: number, cashierName: string) => ActionResult;
  closeDiningSession: (sessionId: string) => ActionResult;
  // Kitchen actions
  markOrderPreparing: (orderId: string) => ActionResult;
  markOrderReady: (orderId: string) => ActionResult;
  // Reset demo data
  resetDemoData: () => void;
}

const PosStoreContext = createContext<PosStoreContextValue | null>(null);

export const PosStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PosStoreState>(() => loadStore());

  // Sync changes across browser tabs via localStorage 'storage' event
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          setState(JSON.parse(event.newValue) as PosStoreState);
        } catch {
          // Ignore malformed storage payload
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updateStore = useCallback((updater: (prev: PosStoreState) => PosStoreState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const updateRestaurantSettings = useCallback(
    (patch: Partial<RestaurantSettings>) => {
      updateStore((prev) => ({
        ...prev,
        restaurant: { ...prev.restaurant, ...patch },
      }));
    },
    [updateStore]
  );

  const addCategory = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      updateStore((prev) => ({
        ...prev,
        categories: [
          ...prev.categories,
          {
            id: `cat-${Date.now()}`,
            name: trimmed,
            sortOrder: prev.categories.length + 1,
            isActive: true,
          },
        ],
      }));
    },
    [updateStore]
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<Category>) => {
      updateStore((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
    },
    [updateStore]
  );

  const reorderCategory = useCallback(
    (id: string, direction: 'up' | 'down') => {
      updateStore((prev) => {
        const sorted = [...prev.categories].sort((a, b) => a.sortOrder - b.sortOrder);
        const index = sorted.findIndex((c) => c.id === id);
        if (index === -1) return prev;
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (swapIndex < 0 || swapIndex >= sorted.length) return prev;

        const current = sorted[index];
        const target = sorted[swapIndex];
        const updated = sorted.map((c) => {
          if (c.id === current.id) return { ...c, sortOrder: target.sortOrder };
          if (c.id === target.id) return { ...c, sortOrder: current.sortOrder };
          return c;
        });
        return { ...prev, categories: updated };
      });
    },
    [updateStore]
  );

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, 'id'>) => {
      updateStore((prev) => ({
        ...prev,
        menuItems: [
          ...prev.menuItems,
          { ...item, id: `item-${Date.now()}` },
        ],
      }));
    },
    [updateStore]
  );

  const updateMenuItem = useCallback(
    (id: string, patch: Partial<MenuItem>) => {
      updateStore((prev) => ({
        ...prev,
        menuItems: prev.menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    },
    [updateStore]
  );

  const addTable = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const slug = trimmed
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      updateStore((prev) => {
        const exists = prev.tables.some((t) => t.id === slug);
        const id = exists ? `${slug}-${Date.now()}` : slug || `table-${Date.now()}`;
        return {
          ...prev,
          tables: [
            ...prev.tables,
            {
              id,
              name: trimmed,
              isActive: true,
              status: 'Available',
              activeSessionId: null,
            },
          ],
        };
      });
    },
    [updateStore]
  );

  const updateTable = useCallback(
    (id: string, patch: Partial<Pick<RestaurantTable, 'name' | 'isActive'>>): ActionResult => {
      const target = state.tables.find((t) => t.id === id);
      if (!target) return { ok: false, error: 'Table not found.' };
      if (patch.isActive === false && target.status === 'Occupied') {
        return {
          ok: false,
          error: 'Cannot deactivate an occupied table. Close its active dining session first.',
        };
      }
      updateStore((prev) => ({
        ...prev,
        tables: prev.tables.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
      return { ok: true };
    },
    [state.tables, updateStore]
  );

  const deleteTable = useCallback(
    (id: string): ActionResult => {
      const target = state.tables.find((t) => t.id === id);
      if (!target) return { ok: false, error: 'Table not found.' };
      if (target.isActive) {
        return {
          ok: false,
          error: 'Deactivate the table first before deleting it.',
        };
      }
      if (target.status === 'Occupied' || target.activeSessionId) {
        return {
          ok: false,
          error: 'Cannot delete a table with an active dining session.',
        };
      }
      updateStore((prev) => ({
        ...prev,
        tables: prev.tables.filter((t) => t.id !== id),
      }));
      return { ok: true };
    },
    [state.tables, updateStore]
  );

  const addStaff = useCallback(
    (member: Omit<StaffMember, 'id'>) => {
      updateStore((prev) => ({
        ...prev,
        staff: [...prev.staff, { ...member, id: `staff-${Date.now()}` }],
      }));
    },
    [updateStore]
  );

  const updateStaff = useCallback(
    (id: string, patch: Partial<StaffMember>) => {
      updateStore((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
    },
    [updateStore]
  );

  const submitCustomerOrder = useCallback(
    (
      tableId: string,
      items: Array<{ menuItemId: string; quantity: number; instructions?: string }>
    ): ActionResult => {
      const table = state.tables.find((t) => t.id === tableId);
      if (!table || !table.isActive) {
        return { ok: false, error: 'This table is unavailable or inactive.' };
      }
      if (items.length === 0) {
        return { ok: false, error: 'Your cart is empty.' };
      }

      const resolvedItems: OrderItem[] = [];
      for (const req of items) {
        const menuItem = state.menuItems.find((m) => m.id === req.menuItemId);
        if (!menuItem || !menuItem.isActive || !menuItem.isAvailable) {
          return {
            ok: false,
            error: `"${menuItem?.name ?? 'Selected item'}" is currently unavailable.`,
          };
        }
        if (req.quantity <= 0) continue;
        resolvedItems.push({
          id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          menuItemId: menuItem.id,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: req.quantity,
          instructions: req.instructions?.trim() || undefined,
        });
      }

      if (resolvedItems.length === 0) {
        return { ok: false, error: 'No valid items to order.' };
      }

      let createdOrder: Order | undefined;
      updateStore((prev) => {
        const currentTable = prev.tables.find((t) => t.id === tableId)!;
        let sessionId = currentTable.activeSessionId;
        let nextSessions = prev.sessions;
        let nextSessionCounter = prev.sessionCounter;
        let nextTables = prev.tables;

        if (!sessionId) {
          sessionId = `ses-${prev.sessionCounter}`;
          const newSession: DiningSession = {
            id: sessionId,
            reference: `SES-${prev.sessionCounter}`,
            tableId: currentTable.id,
            tableName: currentTable.name,
            status: 'Active',
            paymentStatus: 'Unpaid',
            startedAt: new Date().toISOString(),
          };
          nextSessions = [...prev.sessions, newSession];
          nextSessionCounter = prev.sessionCounter + 1;
          nextTables = prev.tables.map((t) =>
            t.id === currentTable.id
              ? { ...t, status: 'Occupied', activeSessionId: sessionId }
              : t
          );
        }

        const newOrder: Order = {
          id: `ord-${prev.orderCounter}`,
          reference: `ORD-${prev.orderCounter}`,
          tableId: currentTable.id,
          tableName: currentTable.name,
          sessionId,
          items: resolvedItems,
          subtotal: calculateOrderSubtotal(resolvedItems),
          status: 'Pending Approval',
          createdAt: new Date().toISOString(),
        };
        createdOrder = newOrder;

        return {
          ...prev,
          tables: nextTables,
          sessions: nextSessions,
          orders: [newOrder, ...prev.orders],
          orderCounter: prev.orderCounter + 1,
          sessionCounter: nextSessionCounter,
        };
      });

      return { ok: true, order: createdOrder };
    },
    [state.menuItems, state.tables, updateStore]
  );

  const approveOrder = useCallback(
    (orderId: string): ActionResult => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, error: 'Order not found.' };
      if (order.status !== 'Pending Approval') {
        return { ok: false, error: 'Only pending orders can be approved.' };
      }
      updateStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'Accepted', acceptedAt: new Date().toISOString() }
            : o
        ),
      }));
      return { ok: true };
    },
    [state.orders, updateStore]
  );

  const rejectOrder = useCallback(
    (orderId: string, reason: string): ActionResult => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, error: 'Order not found.' };
      if (order.status !== 'Pending Approval') {
        return { ok: false, error: 'Only pending orders can be rejected.' };
      }
      updateStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Rejected',
                rejectionReason: reason.trim() || 'Rejected by cashier',
              }
            : o
        ),
      }));
      return { ok: true };
    },
    [state.orders, updateStore]
  );

  const editAndApproveOrder = useCallback(
    (orderId: string, updatedItems: OrderItem[]): ActionResult => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, error: 'Order not found.' };
      if (order.status !== 'Pending Approval') {
        return { ok: false, error: 'Only pending orders can be edited before approval.' };
      }
      const validItems = updatedItems.filter((i) => i.quantity > 0);
      if (validItems.length === 0) {
        return { ok: false, error: 'An approved order must have at least one item. Reject it instead.' };
      }
      updateStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                items: validItems,
                subtotal: calculateOrderSubtotal(validItems),
                status: 'Accepted',
                acceptedAt: new Date().toISOString(),
                editedByCashier: true,
              }
            : o
        ),
      }));
      return { ok: true };
    },
    [state.orders, updateStore]
  );

  const cancelOrder = useCallback(
    (orderId: string, reason: string, cancelledBy: string): ActionResult => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, error: 'Order not found.' };
      if (!['Accepted', 'Preparing', 'Ready'].includes(order.status)) {
        return {
          ok: false,
          error: 'Only Accepted, Preparing, or Ready orders can be cancelled. Served orders cannot be cancelled.',
        };
      }
      if (!reason.trim()) {
        return { ok: false, error: 'A cancellation reason is required.' };
      }
      updateStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Cancelled',
                cancellationReason: reason.trim(),
                cancelledBy: cancelledBy.trim() || 'Cashier',
              }
            : o
        ),
      }));
      return { ok: true };
    },
    [state.orders, updateStore]
  );

  const markOrderPreparing = useCallback(
    (orderId: string): ActionResult => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order || order.status !== 'Accepted') {
        return { ok: false, error: 'Order must be Accepted before preparing.' };
      }
      updateStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: 'Preparing' } : o)),
      }));
      return { ok: true };
    },
    [state.orders, updateStore]
  );

  const markOrderReady = useCallback(
    (orderId: string): ActionResult => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order || order.status !== 'Preparing') {
        return { ok: false, error: 'Order must be Preparing before marking Ready.' };
      }
      updateStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'Ready', readyAt: new Date().toISOString() }
            : o
        ),
      }));
      return { ok: true };
    },
    [state.orders, updateStore]
  );

  const markOrderServed = useCallback(
    (orderId: string): ActionResult => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order || order.status !== 'Ready') {
        return { ok: false, error: 'Order must be Ready before marking Served.' };
      }
      updateStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'Served', servedAt: new Date().toISOString() }
            : o
        ),
      }));
      return { ok: true };
    },
    [state.orders, updateStore]
  );

  const recordCashPayment = useCallback(
    (sessionId: string, amountReceived: number, cashierName: string): ActionResult => {
      const session = state.sessions.find((s) => s.id === sessionId);
      if (!session) return { ok: false, error: 'Dining session not found.' };
      if (session.paymentStatus === 'Paid') {
        return { ok: false, error: 'This dining session is already paid.' };
      }

      const sessionOrders = state.orders.filter((o) => o.sessionId === sessionId);
      const breakdown = calculateSessionBill(sessionOrders, state.restaurant);

      if (amountReceived < breakdown.total) {
        return {
          ok: false,
          error: `Amount received must cover the total due (${breakdown.total.toFixed(2)}).`,
        };
      }

      const changeDue = roundMoney(amountReceived - breakdown.total);
      const paidAt = new Date().toISOString();
      let createdReceipt: Receipt | undefined;

      updateStore((prev) => {
        const payment: Payment = {
          id: `pay-${Date.now()}`,
          sessionId,
          method: 'Cash',
          amountDue: breakdown.total,
          amountReceived: roundMoney(amountReceived),
          changeDue,
          paidAt,
          cashierName: cashierName.trim() || 'Cashier',
        };

        const receipt: Receipt = {
          id: `rcp-${prev.receiptCounter}`,
          reference: `RCP-${prev.receiptCounter}`,
          sessionId,
          sessionReference: session.reference,
          tableName: session.tableName,
          items: combineBillableItems(sessionOrders),
          subtotal: breakdown.subtotal,
          serviceChargeAmount: breakdown.serviceChargeAmount,
          taxAmount: breakdown.taxAmount,
          total: breakdown.total,
          paymentMethod: 'Cash',
          amountReceived: roundMoney(amountReceived),
          changeDue,
          issuedAt: paidAt,
          cashierName: cashierName.trim() || 'Cashier',
        };
        createdReceipt = receipt;

        return {
          ...prev,
          sessions: prev.sessions.map((s) =>
            s.id === sessionId ? { ...s, paymentStatus: 'Paid' } : s
          ),
          payments: [payment, ...prev.payments],
          receipts: [receipt, ...prev.receipts],
          receiptCounter: prev.receiptCounter + 1,
        };
      });

      return { ok: true, receipt: createdReceipt };
    },
    [state.orders, state.restaurant, state.sessions, updateStore]
  );

  const closeDiningSession = useCallback(
    (sessionId: string): ActionResult => {
      const session = state.sessions.find((s) => s.id === sessionId);
      if (!session) return { ok: false, error: 'Dining session not found.' };

      const sessionOrders = state.orders.filter((o) => o.sessionId === sessionId);
      const check = canCloseSession(sessionOrders, session.paymentStatus);
      if (!check.allowed) {
        return { ok: false, error: check.reasons.join(' ') };
      }

      updateStore((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === sessionId
            ? { ...s, status: 'Closed', closedAt: new Date().toISOString() }
            : s
        ),
        tables: prev.tables.map((t) =>
          t.id === session.tableId
            ? { ...t, status: 'Available', activeSessionId: null }
            : t
        ),
      }));
      return { ok: true };
    },
    [state.orders, state.sessions, updateStore]
  );

  const resetDemoData = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
    } catch {
      // Ignore quota errors
    }
    setState(INITIAL_SEED_DATA);
  }, []);

  return (
    <PosStoreContext.Provider
      value={{
        state,
        updateRestaurantSettings,
        addCategory,
        updateCategory,
        reorderCategory,
        addMenuItem,
        updateMenuItem,
        addTable,
        updateTable,
        deleteTable,
        addStaff,
        updateStaff,
        submitCustomerOrder,
        approveOrder,
        rejectOrder,
        editAndApproveOrder,
        cancelOrder,
        markOrderServed,
        recordCashPayment,
        closeDiningSession,
        markOrderPreparing,
        markOrderReady,
        resetDemoData,
      }}
    >
      {children}
    </PosStoreContext.Provider>
  );
};

export function usePosStore(): PosStoreContextValue {
  const ctx = useContext(PosStoreContext);
  if (!ctx) {
    throw new Error('usePosStore must be used inside PosStoreProvider');
  }
  return ctx;
}
