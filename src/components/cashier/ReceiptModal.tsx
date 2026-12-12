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
    window.print();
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
          <div className="rounded border border-gray-300 bg-white p-5 font-mono text-xs text-gray-800 space-y-3">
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
