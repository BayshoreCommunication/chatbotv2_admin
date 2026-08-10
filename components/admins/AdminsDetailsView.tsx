"use client";

import {
  AdminAccount,
  createAdminAction,
  deleteAdminAction,
  getMyAdminProfileAction,
  listAdminsAction,
  updateAdminAction,
} from "@/app/actions/auth";
import Pagination from "@/components/shared/Pagination";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  BiCog,
  BiLockAlt,
  BiPlus,
  BiShieldQuarter,
  BiTrash,
  BiUser,
  BiX,
} from "react-icons/bi";
import { FiEye, FiEyeOff } from "react-icons/fi";

const PAGE_SIZE = 10;

type FormState = {
  name: string;
  email: string;
  password: string;
  role: "admin" | "manager";
  is_active: boolean;
};

const EMPTY_FORM: FormState = {
  name: "",
  email: "",
  password: "",
  role: "admin",
  is_active: true,
};

function roleBadgeClass(role: AdminAccount["role"]) {
  if (role === "super_admin") return "bg-purple-50 text-purple-700";
  if (role === "manager") return "bg-blue-50 text-blue-700";
  return "bg-gray-100 text-gray-700";
}

const AdminsDetailsView = () => {
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [showPassword, setShowPassword] = useState(false);

  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    const res = await listAdminsAction(1, 100);
    if (res.ok && res.data) {
      setAdmins(res.data.admins);
    } else {
      toast.error(res.error || "Failed to load admins");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      const me = await getMyAdminProfileAction();
      setIsSuperAdmin(me.ok && me.data?.role === "super_admin");
      setCheckingRole(false);
    })();
    fetchAdmins();
  }, [fetchAdmins]);

  const totalPages = Math.max(1, Math.ceil(admins.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedAdmins = useMemo(
    () => admins.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [admins, currentPage],
  );

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowPassword(false);
    setShowModal(true);
  };

  const openEditModal = (admin: AdminAccount) => {
    setEditingId(admin.id);
    setForm({
      name: admin.name,
      email: admin.email,
      password: "",
      role: admin.role === "manager" ? "manager" : "admin",
      is_active: admin.is_active,
    });
    setShowPassword(false);
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingId) {
        const payload: Parameters<typeof updateAdminAction>[1] = {
          name: form.name,
          email: form.email,
          role: form.role,
          is_active: form.is_active,
        };
        if (form.password) payload.password = form.password;

        const res = await updateAdminAction(editingId, payload);
        if (res.ok) {
          toast.success("Admin updated");
          closeModal();
          fetchAdmins();
        } else {
          toast.error(res.error || "Failed to update admin");
        }
      } else {
        const res = await createAdminAction({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        });
        if (res.ok) {
          toast.success("Admin created");
          closeModal();
          fetchAdmins();
        } else {
          toast.error(res.error || "Failed to create admin");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (admin: AdminAccount) => {
    if (!confirm(`Delete admin "${admin.name}"? This cannot be undone.`)) return;

    const res = await deleteAdminAction(admin.id);
    if (res.ok) {
      setAdmins((prev) => prev.filter((a) => a.id !== admin.id));
      toast.success("Admin deleted");
    } else {
      toast.error(res.error || "Failed to delete admin");
    }
  };

  return (
    <div className="flex flex-col gap-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Staff Accounts</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage staff accounts (admins &amp; managers) who can access this
              panel
            </p>
          </div>
          {isSuperAdmin && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-4 py-2 bg-thunder-black text-white rounded-lg text-sm font-medium hover:bg-thunder-black/90 transition-colors"
            >
              <BiPlus size={18} />
              Add Admin
            </button>
          )}
        </div>

        {!checkingRole && !isSuperAdmin && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
            <BiShieldQuarter size={18} />
            Only a super admin can create, edit, or remove staff accounts.
          </div>
        )}
      </div>

      {/* Admins Table */}
      <div className="rounded border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4">
                        <div className="h-4 w-32 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-40 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-20 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-16 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-12 bg-gray-100 animate-pulse rounded ml-auto"></div>
                      </td>
                    </tr>
                  ))
                : paginatedAdmins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {admin.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{admin.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${roleBadgeClass(admin.role)}`}
                        >
                          {admin.role.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            admin.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {admin.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {isSuperAdmin && admin.role !== "super_admin" ? (
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={() => openEditModal(admin)}
                              className="text-gray-500 hover:text-gray-900 transition-colors p-1"
                              title="Edit admin"
                            >
                              <BiCog size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(admin)}
                              className="text-red-500 hover:text-red-700 transition-colors p-1"
                              title="Delete admin"
                            >
                              <BiTrash size={18} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!loading && admins.length === 0 && (
          <div className="text-center py-20 bg-white">
            <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <BiUser size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No admin accounts found
            </h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              Staff accounts you create will appear here.
            </p>
          </div>
        )}

        {!loading && admins.length > 0 && totalPages > 1 && (
          <div className="border-t border-gray-200 px-6 py-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editingId ? "Edit Admin" : "Add Admin"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-700 transition-colors"
              >
                <BiX size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  {editingId ? "New Password (optional)" : "Password"}
                </label>
                <div className="relative flex items-center">
                  <BiLockAlt className="absolute left-3 h-4 w-4 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required={!editingId}
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-9 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <FiEyeOff className="h-4 w-4" />
                    ) : (
                      <FiEye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, role: e.target.value as "admin" | "manager" }))
                  }
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                >
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                </select>
              </div>

              {editingId && (
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, is_active: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  Active
                </label>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-thunder-black px-4 py-2 text-sm font-medium text-white hover:bg-thunder-black/90 disabled:opacity-60"
                >
                  {submitting ? "Saving…" : editingId ? "Save Changes" : "Create Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminsDetailsView;
