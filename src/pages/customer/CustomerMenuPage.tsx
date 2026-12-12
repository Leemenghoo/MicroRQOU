import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { usePosStore } from '../../context/PosStoreContext';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { MenuItem } from '../../types/pos';
import { formatCurrency, formatTime } from '../../utils/calculations';

interface CartEntry {
  key: string;
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  instructions: string;
}

export const CustomerMenuPage: React.FC = () => {
  const { tableId } = useParams<{ tableId: string }>();
  const { state, submitCustomerOrder } = usePosStore();
  const { restaurant, categories, menuItems, tables, sessions, orders } = state;

  const table = tables.find((t) => t.id === tableId);

  const [activeTab, setActiveTab] = useState<'menu' | 'orders'>('menu');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Cart state (local to this customer browser session)
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Item detail modal
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [detailNotes, setDetailNotes] = useState('');

  // Submission feedback
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrderRef, setConfirmedOrderRef] = useState<string | null>(null);

  const activeCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const activeCategoryIds = useMemo(
    () => new Set(activeCategories.map((c) => c.id)),
    [activeCategories]
  );

  const visibleItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (!item.isActive) return false;
      if (!activeCategoryIds.has(item.categoryId)) return false;
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [menuItems, activeCategoryIds, selectedCategory]);

  const activeSession = useMemo(() => {
    if (!table?.activeSessionId) return null;
    return (
      sessions.find(
        (s) => s.id === table.activeSessionId && s.status === 'Active'
      ) ?? null
    );
  }, [sessions, table]);

  const sessionOrders = useMemo(() => {
    if (!activeSession) return [];
    return orders.filter((o) => o.sessionId === activeSession.id);
  }, [orders, activeSession]);

  const cartItemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.quantity,
    0
  );

  const openItemDetail = (item: MenuItem) => {
    if (!item.isAvailable) return;
    setDetailItem(item);
    setDetailQty(1);
    setDetailNotes('');
  };

  const addToCart = (item: MenuItem, quantity: number, instructions: string) => {
    if (!item.isAvailable || quantity <= 0) return;
    const cleanNotes = instructions.trim();
    const key = `${item.id}::${cleanNotes}`;
    setCart((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) =>
          e.key === key ? { ...e, quantity: e.quantity + quantity } : e
        );
      }
      return [
        ...prev,
        {
          key,
          menuItemId: item.id,
          name: item.name,
          unitPrice: item.price,
          quantity,
          instructions: cleanNotes,
        },
      ];
    });
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((e) => e.key !== key));
  };

  const handleSubmitOrder = () => {
    if (!table) return;
    setSubmitError('');
    const result = submitCustomerOrder(
      table.id,
      cart.map((c) => ({
        menuItemId: c.menuItemId,
        quantity: c.quantity,
        instructions: c.instructions || undefined,
      }))
    );
    if (!result.ok) {
      setSubmitError(result.error ?? 'Could not submit order.');
      return;
    }
    setCart([]);
    setCartOpen(false);
    setConfirmedOrderRef(result.order?.reference ?? 'Order');
    setActiveTab('orders');
  };

  if (!table || !table.isActive) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-md rounded-md border border-gray-200 bg-white p-6 text-center">
          <UtensilsCrossed className="mx-auto h-10 w-10 text-gray-400" />
          <h1 className="mt-3 text-lg font-bold text-gray-900">
            Table Unavailable
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {!table
              ? `We could not find table "${tableId}". Please scan a valid table QR code.`
              : `${table.name} is currently inactive. Please ask a staff member for assistance.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Restaurant Header */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-10 w-10 rounded border border-gray-200 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-purple-700 text-sm font-bold text-white">
                {restaurant.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">
                {restaurant.name}
              </h1>
              <p className="text-xs font-medium text-purple-700">{table.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-1.5 rounded bg-purple-700 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-800"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            {cartItemCount > 0 && (
              <span className="rounded bg-white px-1.5 py-0.5 text-xs font-bold text-purple-700">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>

        {/* Menu / Orders Tabs */}
        <div className="mx-auto flex max-w-2xl border-t border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`flex-1 py-2.5 text-center text-sm font-medium border-b-2 ${
              activeTab === 'menu'
                ? 'border-purple-700 text-purple-700'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium border-b-2 ${
              activeTab === 'orders'
                ? 'border-purple-700 text-purple-700'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>My Table Orders ({sessionOrders.length})</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-4">
        {confirmedOrderRef && (
          <div className="mb-4 flex items-start justify-between gap-3 rounded-md border border-green-700 bg-green-600 p-3.5 text-white">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">
                  Order {confirmedOrderRef} submitted for {table.name}!
                </p>
                <p className="text-xs text-green-50">
                  Waiting for cashier approval. You can still browse the menu to place
                  another order.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmedOrderRef(null)}
              className="text-xs font-semibold underline"
            >
              Close
            </button>
          </div>
        )}

        {activeTab === 'menu' ? (
          <>
            {/* Category Filter Bar */}
            <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`shrink-0 rounded px-3 py-1.5 text-xs font-medium ${
                  selectedCategory === 'all'
                    ? 'bg-purple-700 text-white'
                    : 'border border-gray-300 bg-white text-gray-700'
                }`}
              >
                All
              </button>
              {activeCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 rounded px-3 py-1.5 text-xs font-medium ${
                    selectedCategory === cat.id
                      ? 'bg-purple-700 text-white'
                      : 'border border-gray-300 bg-white text-gray-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Menu Items List */}
            <div className="space-y-3">
              {visibleItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => item.isAvailable && openItemDetail(item)}
                  className={`flex gap-3 rounded-md border border-gray-200 bg-white p-3 ${
                    item.isAvailable
                      ? 'cursor-pointer hover:border-purple-600'
                      : 'opacity-70'
                  }`}
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-20 w-20 shrink-0 rounded border border-gray-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded border border-gray-200 bg-gray-100 text-xs text-gray-400">
                      No image
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-gray-900">
                          {item.name}
                        </h3>
                        {!item.isAvailable && (
                          <span className="shrink-0 rounded bg-gray-600 px-2 py-0.5 text-[11px] font-medium text-white">
                            Unavailable
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-gray-600">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm font-bold text-gray-900">
                        {formatCurrency(item.price, restaurant.currency)}
                      </span>
                      <button
                        type="button"
                        disabled={!item.isAvailable}
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(item, 1, '');
                        }}
                        className="inline-flex items-center gap-1 rounded bg-purple-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {visibleItems.length === 0 && (
                <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
                  No menu items available in this category.
                </div>
              )}
            </div>
          </>
        ) : (
          /* Customer Order Status View */
          <div className="space-y-3">
            <div className="rounded-md border border-gray-200 bg-white p-3.5 text-sm text-gray-700">
              <div className="flex items-center justify-between">
                <span>
                  Table: <strong>{table.name}</strong>
                </span>
                <StatusBadge status={table.status} />
              </div>
              {activeSession && (
                <p className="mt-1 text-xs text-gray-500">
                  Session {activeSession.reference} • Started at{' '}
                  {formatTime(activeSession.startedAt)}
                </p>
              )}
            </div>

            {sessionOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-md border border-gray-200 bg-white p-4 space-y-2.5"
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
                    <li key={item.id} className="flex justify-between text-gray-700">
                      <div>
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        {item.instructions && (
                          <p className="text-xs text-gray-500">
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

                {order.rejectionReason && (
                  <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    Rejection reason: {order.rejectionReason}
                  </div>
                )}
                {order.cancellationReason && (
                  <div className="rounded border border-gray-300 bg-gray-100 px-3 py-2 text-xs text-gray-700">
                    Cancelled: {order.cancellationReason}
                  </div>
                )}

                <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-semibold text-gray-900">
                  <span>Order Subtotal</span>
                  <span>{formatCurrency(order.subtotal, restaurant.currency)}</span>
                </div>
              </div>
            ))}

            {sessionOrders.length === 0 && (
              <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
                No orders placed yet for this session. Browse the menu to place an order.
              </div>
            )}

            <p className="pt-2 text-center text-xs text-gray-500">
              When you are ready to pay, please call a staff member in person.
            </p>
          </div>
        )}
      </main>

      {/* Sticky Bottom Cart Bar */}
      {cartItemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white p-3">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div>
              <p className="text-xs text-gray-500">
                {cartItemCount} item(s) • {table.name}
              </p>
              <p className="text-base font-bold text-gray-900">
                {formatCurrency(cartSubtotal, restaurant.currency)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="rounded bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
            >
              View Cart & Order
            </button>
          </div>
        </div>
      )}

      {/* Item Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.name ?? ''}
        maxWidthClass="max-w-md"
      >
        {detailItem && (
          <div className="space-y-4">
            {detailItem.imageUrl && (
              <img
                src={detailItem.imageUrl}
                alt={detailItem.name}
                className="h-44 w-full rounded border border-gray-200 object-cover"
              />
            )}
            <p className="text-sm text-gray-600">{detailItem.description}</p>
            <p className="text-base font-bold text-gray-900">
              {formatCurrency(detailItem.price, restaurant.currency)}
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Preparation Instructions (optional)
              </label>
              <textarea
                rows={2}
                value={detailNotes}
                onChange={(e) => setDetailNotes(e.target.value)}
                placeholder="e.g. No onions, less ice, extra spicy..."
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  className="rounded border border-gray-300 p-2 text-gray-700 hover:bg-gray-50"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">
                  {detailQty}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => q + 1)}
                  className="rounded border border-gray-300 p-2 text-gray-700 hover:bg-gray-50"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(detailItem, detailQty, detailNotes);
                  setDetailItem(null);
                }}
                className="rounded bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
              >
                Add{' '}
                {formatCurrency(
                  detailItem.price * detailQty,
                  restaurant.currency
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cart Modal */}
      <Modal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={`Your Cart — ${table.name}`}
        subtitle="Review items before submitting to the cashier"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          {submitError && (
            <div className="rounded bg-red-600 px-3 py-2 text-sm text-white">
              {submitError}
            </div>
          )}

          {cart.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">
              Your cart is empty.
            </p>
          ) : (
            <div className="divide-y divide-gray-200">
              {cart.map((entry) => (
                <div key={entry.key} className="py-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {entry.name}
                      </p>
                      {entry.instructions && (
                        <p className="text-xs text-gray-500">
                          Note: {entry.instructions}
                        </p>
                      )}
                      <p className="text-xs text-gray-600">
                        {formatCurrency(entry.unitPrice, restaurant.currency)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartItem(entry.key)}
                      className="rounded p-1 text-gray-400 hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCartQty(entry.key, -1)}
                        className="rounded border border-gray-300 p-1 text-gray-700 hover:bg-gray-50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(entry.key, 1)}
                        className="rounded border border-gray-300 p-1 text-gray-700 hover:bg-gray-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(
                        entry.unitPrice * entry.quantity,
                        restaurant.currency
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="border-t border-gray-200 pt-3 space-y-3">
              <div className="flex items-center justify-between text-base font-bold text-gray-900">
                <span>Subtotal</span>
                <span>{formatCurrency(cartSubtotal, restaurant.currency)}</span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="flex-1 rounded border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Back to Menu
                </button>
                <button
                  type="button"
                  onClick={handleSubmitOrder}
                  className="flex-1 rounded bg-purple-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
                >
                  Submit Order
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
