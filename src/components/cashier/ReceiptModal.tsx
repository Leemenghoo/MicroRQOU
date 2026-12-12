import React from 'react';
import { Printer } from 'lucide-react';
import { Modal } from '../ui/Modal';
import type { Receipt, RestaurantSettings } from '../../types/pos';
import { formatCurrency, formatDateTime } from '../../utils/calculations';

interface ReceiptModalProps {
  receipt: Receipt | null;
  restaurant: RestaurantSettings;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  receipt,
  restaurant,
  onClose,
}) => {
  const handlePrint = () => {
    if (!receipt) return;
    const itemRows = receipt.items
      .map(
        (item) => `
          <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <span>${item.quantity}x ${item.name}</span>
            <span>${formatCurrency(item.unitPrice * item.quantity, restaurant.currency)}</span>
          </div>`
      )
      .join('');

    const win = window.open('', '_blank', 'width=420,height=680');
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Receipt ${receipt.reference}</title>
          <style>
            body { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; color: #1f2937; margin: 0; padding: 24px; }
            .receipt { max-width: 320px; margin: 0 auto; }
            .center { text-align: center; }
            .divider { border-top: 1px dashed #d1d5db; margin: 10px 0; }
            .row { display: flex; justify-content: space-between; margin-bottom: 3px; }
            .bold { font-weight: 700; color: #111827; }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="center">
              ${restaurant.logoUrl ? `<img src="${restaurant.logoUrl}" alt="${restaurant.name}" style="width:48px;height:48px;object-fit:cover;margin:0 auto 8px;display:block;border-radius:4px;" />` : ''}
              <div class="bold" style="font-size:14px;">${restaurant.name}</div>
              ${restaurant.address ? `<div>${restaurant.address}</div>` : ''}
              ${restaurant.contactNumber ? `<div>${restaurant.contactNumber}</div>` : ''}
            </div>
            <div class="divider"></div>
            <div class="row"><span>Receipt:</span><span class="bold">${receipt.reference}</span></div>
            <div class="row"><span>Session:</span><span>${receipt.sessionReference}</span></div>
            <div class="row"><span>Table:</span><span>${receipt.tableName}</span></div>
            <div class="row"><span>Date:</span><span>${formatDateTime(receipt.issuedAt)}</span></div>
            <div class="row"><span>Cashier:</span><span>${receipt.cashierName}</span></div>
            <div class="divider"></div>
            ${itemRows}
            <div class="divider"></div>
            <div class="row"><span>Subtotal</span><span>${formatCurrency(receipt.subtotal, restaurant.currency)}</span></div>
            ${receipt.serviceChargeAmount > 0 ? `<div class="row"><span>Service Charge</span><span>${formatCurrency(receipt.serviceChargeAmount, restaurant.currency)}</span></div>` : ''}
            ${receipt.taxAmount > 0 ? `<div class="row"><span>Tax</span><span>${formatCurrency(receipt.taxAmount, restaurant.currency)}</span></div>` : ''}
            <div class="row bold" style="font-size:14px;margin-top:6px;"><span>TOTAL</span><span>${formatCurrency(receipt.total, restaurant.currency)}</span></div>
            <div class="divider"></div>
            <div class="row"><span>Payment Method</span><span>${receipt.paymentMethod}</span></div>
            <div class="row"><span>Amount Received</span><span>${formatCurrency(receipt.amountReceived, restaurant.currency)}</span></div>
            <div class="row bold"><span>Change Due</span><span>${formatCurrency(receipt.changeDue, restaurant.currency)}</span></div>
            <p class="center" style="margin-top:16px;color:#6b7280;font-size:11px;">Thank you for dining with us!</p>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <Modal
      open={Boolean(receipt)}
      onClose={onClose}
      title={receipt ? `Receipt ${receipt.reference}` : 'Receipt'}
      maxWidthClass="max-w-md"
    >
      {receipt && (
        <div className="space-y-4">
          <div
            id="printable-receipt"
            className="rounded border border-gray-300 bg-white p-5 font-mono text-xs text-gray-800 space-y-3"
          >
            <div className="text-center border-b border-dashed border-gray-300 pb-3">
              {restaurant.logoUrl && (
                <img
                  src={restaurant.logoUrl}
                  alt={restaurant.name}
                  className="mx-auto mb-2 h-12 w-12 rounded object-cover"
                />
              )}
              <p className="text-sm font-bold text-gray-900">{restaurant.name}</p>
              {restaurant.address && <p>{restaurant.address}</p>}
              {restaurant.contactNumber && <p>{restaurant.contactNumber}</p>}
            </div>

            <div className="space-y-0.5 border-b border-dashed border-gray-300 pb-3">
              <div className="flex justify-between">
                <span>Receipt:</span>
                <span className="font-bold">{receipt.reference}</span>
              </div>
              <div className="flex justify-between">
                <span>Session:</span>
                <span>{receipt.sessionReference}</span>
              </div>
              <div className="flex justify-between">
                <span>Table:</span>
                <span>{receipt.tableName}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{formatDateTime(receipt.issuedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier:</span>
                <span>{receipt.cashierName}</span>
              </div>
            </div>

            <div className="space-y-1.5 border-b border-dashed border-gray-300 pb-3">
              {receipt.items.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="flex justify-between gap-2">
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span>
                    {formatCurrency(
                      item.unitPrice * item.quantity,
                      restaurant.currency
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 border-b border-dashed border-gray-300 pb-3">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(receipt.subtotal, restaurant.currency)}</span>
              </div>
              {receipt.serviceChargeAmount > 0 && (
                <div className="flex justify-between">
                  <span>Service Charge</span>
                  <span>
                    {formatCurrency(
                      receipt.serviceChargeAmount,
                      restaurant.currency
                    )}
                  </span>
                </div>
              )}
              {receipt.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{formatCurrency(receipt.taxAmount, restaurant.currency)}</span>
                </div>
              )}
              <div className="flex justify-between pt-1 text-sm font-bold text-gray-900">
                <span>TOTAL</span>
                <span>{formatCurrency(receipt.total, restaurant.currency)}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span>{receipt.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Amount Received</span>
                <span>
                  {formatCurrency(receipt.amountReceived, restaurant.currency)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-gray-900">
                <span>Change Due</span>
                <span>{formatCurrency(receipt.changeDue, restaurant.currency)}</span>
              </div>
            </div>

            <p className="pt-2 text-center text-[11px] text-gray-500">
              Thank you for dining with us!
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
