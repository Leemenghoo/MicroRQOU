import React, { useState } from 'react';
import { ChevronDown, Pencil, Plus } from 'lucide-react';
import { usePosStore } from '../../context/PosStoreContext';
import { Modal } from '../../components/ui/Modal';
import type { StaffMember, StaffRole } from '../../types/pos';

const ROLES: StaffRole[] = ['Owner', 'Cashier', 'Kitchen'];

export const OwnerStaffPage: React.FC = () => {
  const { state, addStaff, updateStaff } = usePosStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffRole>('Cashier');
  const [isActive, setIsActive] = useState(true);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setRole('Cashier');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (member: StaffMember) => {
    setEditing(member);
    setName(member.name);
    setRole(member.role);
    setIsActive(member.isActive);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateStaff(editing.id, { name: name.trim(), role, isActive });
    } else {
      addStaff({ name: name.trim(), role, isActive });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-900">Staff Management</h1>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded bg-purple-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-purple-800"
        >
          <Plus className="h-4 w-4" />
          Add Staff
        </button>
      </div>

      <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-2.5">Name</th>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {state.staff.map((member) => (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{member.name}</td>
                <td className="px-4 py-3">
                  <span className="inline-block rounded bg-purple-700 px-2 py-0.5 text-xs font-medium text-white">
                    {member.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateStaff(member.id, { isActive: !member.isActive })
                    }
                    className={`rounded px-2.5 py-1 text-xs font-medium text-white ${
                      member.isActive ? 'bg-green-600' : 'bg-gray-500'
                    }`}
                  >
                    {member.isActive ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(member)}
                    className="inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Staff Member' : 'Add Staff Member'}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              placeholder="e.g. Dara Kim"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <div className="relative mt-1">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
                className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 pr-9 text-sm focus:border-purple-600 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-purple-700"
            />
            Active staff account
          </label>

          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800"
            >
              {editing ? 'Save Changes' : 'Add Staff'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
