import type { Order, OrderItem, RestaurantSettings } from '../types/pos';

export interface BillBreakdown {
  subtotal: number;
  serviceChargeAmount: number;
  taxAmount: number;
  total: number;
}

/**
 * Formats a numeric amount using the restaurant's configured currency.
 */
export function formatCurrency(amount: number, currency = 'USD'): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: currency === 'KHR' ? 0 : 2,
      maximumFractionDigits: currency === 'KHR' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/**
 * Computes the subtotal of an order's line items.
 */
export function calculateOrderSubtotal(items: OrderItem[]): number {
  const sum = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  return roundMoney(sum);
}

/**
 * Returns only orders that should be included in a session's bill
 * (excludes Rejected and Cancelled orders).
 */
export function getBillableOrders(orders: Order[]): Order[] {
  return orders.filter((o) => o.status !== 'Rejected' && o.status !== 'Cancelled');
}

/**
 * Combines line items across all billable orders in a session.
 */
export function combineBillableItems(orders: Order[]): OrderItem[] {
  const billable = getBillableOrders(orders);
  const combined: OrderItem[] = [];

  for (const order of billable) {
    for (const item of order.items) {
      combined.push({ ...item });
    }
  }

  return combined;
}

/**
 * Calculates subtotal, service charge, tax, and final total for a dining session.
 * When service charge is enabled and `isServiceChargeTaxable` is true,
 * tax is calculated on (Subtotal + Service Charge).
 */
export function calculateSessionBill(
  orders: Order[],
  settings: RestaurantSettings
): BillBreakdown {
  const billable = getBillableOrders(orders);
  const subtotal = roundMoney(
    billable.reduce((acc, order) => acc + order.subtotal, 0)
  );

  const serviceChargeAmount = settings.serviceChargeEnabled
    ? roundMoney(subtotal * (settings.serviceChargeRate / 100))
    : 0;

  const taxableBase = settings.isServiceChargeTaxable
    ? subtotal + serviceChargeAmount
    : subtotal;

  const taxAmount = settings.taxEnabled
    ? roundMoney(taxableBase * (settings.taxRate / 100))
    : 0;

  const total = roundMoney(subtotal + serviceChargeAmount + taxAmount);

  return {
    subtotal,
    serviceChargeAmount,
    taxAmount,
    total,
  };
}

/**
 * Checks whether a dining session can be safely closed by the cashier.
 */
export function canCloseSession(
  orders: Order[],
  paymentStatus: 'Unpaid' | 'Paid'
): { allowed: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (paymentStatus !== 'Paid') {
    reasons.push('The bill has not been fully paid yet.');
  }

  const unfinishedStatuses = new Set(['Pending Approval', 'Accepted', 'Preparing', 'Ready']);
  const unfinished = orders.filter((o) => unfinishedStatuses.has(o.status));

  if (unfinished.length > 0) {
    reasons.push(
      `${unfinished.length} order(s) are still pending, preparing, or waiting to be served.`
    );
  }

  return {
    allowed: reasons.length === 0,
    reasons,
  };
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatTime(isoString?: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(isoString?: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
