import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import type { RestaurantSettings } from '../../types/pos';

const CURRENCIES = ['USD', 'KHR', 'EUR', 'GBP'];

export const OwnerSettingsPage: React.FC = () => {
  const { state, updateRestaurantSettings } = usePosStore();
  const [form, setForm] = useState<RestaurantSettings>(state.restaurant);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setForm(state.restaurant);
  }, [state.restaurant]);

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((f) => ({ ...f, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateRestaurantSettings({
      ...form,
      taxRate: Math.max(0, Number(form.taxRate) || 0),
      serviceChargeRate: Math.max(0, Number(form.serviceChargeRate) || 0),
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      </div>

      {savedBanner && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm">
          Restaurant settings saved.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile */}
        <div className="rounded-md border border-gray-200 bg-white p-5 space-y-4">
          <h2 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-900">
            Restaurant Profile
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Restaurant Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Contact Number
              </label>
              <input
                type="text"
                value={form.contactNumber}
                onChange={(e) =>
                  setForm((f) => ({ ...f, contactNumber: e.target.value }))
                }
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Opening Hours
              </label>
              <input
                type="text"
                value={form.openingHours}
                onChange={(e) =>
                  setForm((f) => ({ ...f, openingHours: e.target.value }))
                }
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Currency</label>
              <div className="relative mt-1">
                <select
                  value={form.currency}
                  onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                  className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 pr-9 text-sm focus:border-purple-600 focus:outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Short Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Logo (URL or Local Preview)
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={form.logoUrl}
                onChange={(e) => setForm((f) => ({ ...f, logoUrl: e.target.value }))}
                placeholder="https://... or choose file"
                className="min-w-0 flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              />
              <label className="cursor-pointer rounded border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
                Choose Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFile}
                  className="hidden"
                />
              </label>
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, logoUrl: '' }))}
                  className="rounded border border-gray-300 px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-50"
                >
                  Clear
                </button>
              )}
            </div>
            {form.logoUrl && (
              <img
                src={form.logoUrl}
                alt="Logo preview"
                className="mt-2 h-14 w-14 rounded border border-gray-200 object-cover"
              />
            )}
          </div>
        </div>

        {/* Tax & Service Charge */}
        <div className="rounded-md border border-gray-200 bg-white p-5 space-y-4">
          <h2 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-900">
            Tax & Service Charge
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded border border-gray-200 p-4 space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-900">
                <input
                  type="checkbox"
                  checked={form.serviceChargeEnabled}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      serviceChargeEnabled: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-purple-700"
                />
                Enable Service Charge
              </label>
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Service Charge (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  disabled={!form.serviceChargeEnabled}
                  value={form.serviceChargeRate}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      serviceChargeRate: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-sm disabled:bg-gray-100"
                />
              </div>
            </div>

            <div className="rounded border border-gray-200 p-4 space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-900">
                <input
                  type="checkbox"
                  checked={form.taxEnabled}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, taxEnabled: e.target.checked }))
                  }
                  className="h-4 w-4 accent-purple-700"
                />
                Enable Tax
              </label>
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  disabled={!form.taxEnabled}
                  value={form.taxRate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, taxRate: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-sm disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.isServiceChargeTaxable}
              disabled={!form.taxEnabled || !form.serviceChargeEnabled}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  isServiceChargeTaxable: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-purple-700"
            />
            Service charge is taxable (calculate tax on Subtotal + Service Charge)
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded bg-purple-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-purple-800"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
