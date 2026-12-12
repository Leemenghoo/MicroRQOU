import React, { useState } from 'react';
import { Receipt as ReceiptIcon } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import { ReceiptModal } from '../../components/cashier/ReceiptModal';
import type { Receipt } from '../../types/pos';
import { formatCurrency, formatDateTime } from '../../utils/calculations';

export const CashierReceiptsPage: React.FC = () => {
  const { state } = usePosStore();
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Receipts</h1>
      </div>

      <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-2.5">Receipt</th>
                <th className="px-4 py-2.5">Table</th>
                <th className="px-4 py-2.5">Session</th>
                <th className="px-4 py-2.5">Cashier</th>
                <th className="px-4 py-2.5">Total</th>
                <th className="px-4 py-2.5">Issued</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {state.receipts.map((rcp) => (
                <tr key={rcp.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900">
                    {rcp.reference}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                    {rcp.tableName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {rcp.sessionReference}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                    {rcp.cashierName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-bold text-purple-700">
                    {formatCurrency(rcp.total, state.restaurant.currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                    {formatDateTime(rcp.issuedAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(rcp)}
                      className="inline-flex items-center gap-1 rounded bg-purple-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-800"
                    >
                      <ReceiptIcon className="h-3.5 w-3.5" />
                      View / Print
                    </button>
                  </td>
                </tr>
              ))}
              {state.receipts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    No receipts issued yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptModal
        receipt={selectedReceipt}
        restaurant={state.restaurant}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
