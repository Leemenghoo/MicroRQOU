import React, { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, Pencil, Plus, Printer, QrCode, Trash2 } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { usePosStore } from '../../context/PosStoreContext';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { RestaurantTable } from '../../types/pos';

export const OwnerTablesPage: React.FC = () => {
  const { state, addTable, updateTable, deleteTable } = usePosStore();
  const [errorBanner, setErrorBanner] = useState('');

  useEffect(() => {
    if (!errorBanner) return;
    const timer = setTimeout(() => setErrorBanner(''), 3500);
    return () => clearTimeout(timer);
  }, [errorBanner]);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<RestaurantTable | null>(null);

  // Add/Edit table modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<RestaurantTable | null>(null);
  const [tableName, setTableName] = useState('');

  // QR modal
  const [qrTable, setQrTable] = useState<RestaurantTable | null>(null);
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  const openAdd = () => {
    setEditingTable(null);
    setTableName('');
    setFormOpen(true);
  };

  const openEdit = (table: RestaurantTable) => {
    setEditingTable(table);
    setTableName(table.name);
    setFormOpen(true);
  };

  const handleSaveTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableName.trim()) return;
    if (editingTable) {
      updateTable(editingTable.id, { name: tableName.trim() });
    } else {
      addTable(tableName.trim());
    }
    setFormOpen(false);
  };

  const handleToggleActive = (table: RestaurantTable) => {
    setErrorBanner('');
    const res = updateTable(table.id, { isActive: !table.isActive });
    if (!res.ok && res.error) {
      setErrorBanner(res.error);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setErrorBanner('');
    const res = deleteTable(deleteTarget.id);
    if (!res.ok && res.error) {
      setErrorBanner(res.error);
    }
    setDeleteTarget(null);
  };

  const getQrUrl = (tableId: string) =>
    `${window.location.origin}/menu/${tableId}`;

  const handleDownloadQr = () => {
    if (!qrTable || !qrWrapperRef.current) return;
    const canvas = qrWrapperRef.current.querySelector('canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${qrTable.id}-qr.png`;
    link.click();
  };

  const handlePrintQr = () => {
    if (!qrTable || !qrWrapperRef.current) return;
    const canvas = qrWrapperRef.current.querySelector('canvas');
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/png');
    const win = window.open('', '_blank', 'width=420,height=520');
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html>
        <head><title>${qrTable.name} QR Code</title></head>
        <body style="font-family: sans-serif; text-align: center; padding: 32px;">
          <h2 style="margin-bottom: 4px;">${state.restaurant.name}</h2>
          <h3 style="margin-top: 0; color: #6d28d9;">${qrTable.name}</h3>
          <img src="${imgData}" alt="QR Code" style="width: 240px; height: 240px; margin: 16px auto;" />
          <p style="font-size: 13px; color: #4b5563;">Scan to view menu & place your order</p>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-900">Tables & QR Codes</h1>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded bg-purple-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-purple-800"
        >
          <Plus className="h-4 w-4" />
          Add Table
        </button>
      </div>

      {errorBanner && (
        <div className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded border border-red-300 bg-red-600 px-4 py-2.5 text-sm text-white shadow-sm">
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner('')}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.tables.map((table) => {
          const activeSession = table.activeSessionId
            ? state.sessions.find((s) => s.id === table.activeSessionId)
            : null;
          return (
            <div
              key={table.id}
              className="flex flex-col justify-between rounded-md border border-gray-200 bg-white p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">{table.name}</h3>
                    <p className="text-xs text-gray-500">/menu/{table.id}</p>
                  </div>
                  <StatusBadge status={table.status} />
                </div>

                <div className="mt-3 text-xs text-gray-600">
                  {activeSession ? (
                    <span>
                      Active Session: <strong>{activeSession.reference}</strong>
                    </span>
                  ) : (
                    <span>No active session</span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-200 pt-3">
                <button
                  type="button"
                  onClick={() => setQrTable(table)}
                  className="inline-flex items-center gap-1 rounded bg-purple-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-purple-800"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  QR Code
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(table)}
                  className="inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(table)}
                  className={`ml-auto rounded px-2.5 py-1.5 text-xs font-medium text-white ${
                    table.isActive
                      ? 'bg-gray-700 hover:bg-gray-800'
                      : 'bg-gray-400 hover:bg-gray-500'
                  }`}
                >
                  {table.isActive ? 'Active' : 'Inactive'}
                </button>
                {!table.isActive && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(table)}
                    className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                    title="Delete inactive table"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Table Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingTable ? 'Edit Table' : 'Add Table'}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveTable} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Table Name / Number
            </label>
            <input
              type="text"
              required
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              placeholder="e.g. Table 07"
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800"
            >
              {editingTable ? 'Save Changes' : 'Add Table'}
            </button>
          </div>
        </form>
      </Modal>

      {/* QR Code Preview Modal */}
      <Modal
        open={Boolean(qrTable)}
        onClose={() => setQrTable(null)}
        title={qrTable ? `${qrTable.name} — QR Code` : 'QR Code'}
        subtitle={state.restaurant.name}
        maxWidthClass="max-w-sm"
      >
        {qrTable && (
          <div className="flex flex-col items-center text-center">
            <div
              ref={qrWrapperRef}
              className="rounded border border-gray-200 bg-white p-4"
            >
              <QRCodeCanvas value={getQrUrl(qrTable.id)} size={200} />
            </div>
            <p className="mt-3 break-all text-xs text-gray-500">
              {getQrUrl(qrTable.id)}
            </p>

            <div className="mt-5 flex w-full flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center gap-1.5 rounded bg-purple-700 px-3 py-2 text-xs font-medium text-white hover:bg-purple-800"
              >
                <Download className="h-4 w-4" />
                Download PNG
              </button>
              <button
                type="button"
                onClick={handlePrintQr}
                className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
              <a
                href={`/menu/${qrTable.id}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <ExternalLink className="h-4 w-4" />
                Open Menu
              </a>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Table"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}"?`
            : ''
        }
        confirmLabel="Delete Table"
        variant="danger"
      />
    </div>
  );
};
