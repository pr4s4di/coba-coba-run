"use client";

import { useState } from "react";
import { Badge, Button, FieldError, Skeleton } from "@/components/ui/ui";
import { Modal } from "@/components/ui/Modal";
import { useSession, useUsers } from "@/lib/hooks";
import { AdminUser, ALL_PERMS, Perm, Role } from "@/lib/types";
import { userCreateSchema, UserCreateInput } from "@/lib/schemas";

const PERM_LABEL: Record<Perm, string> = {
  dashboard: "Dashboard",
  participants: "Peserta",
  racepack: "Race Pack",
  users: "Pengguna",
};

export default function UsersPage() {
  const { session, loading: sessionLoading } = useSession();
  const { users, loading, create } = useUsers();
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const q = query.trim().toLowerCase();
  const filtered = users.filter(
    (u) => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q),
  );

  if (sessionLoading || loading) {
    return (
      <div className="space-y-4">
        <Skeleton h={40} />
        <Skeleton h={280} />
      </div>
    );
  }

  // Only a Super Admin may manage users.
  if (session?.role !== "superadmin") {
    return (
      <div data-testid="restricted-state" className="rounded-lg border-2 border-crimson bg-crimson/5 p-10 text-center" role="alert">
        <p className="font-display text-2xl font-black uppercase text-crimson">Akses Dibatasi</p>
        <p className="mt-3 text-sm text-carbon/70">
          Hanya Super Admin yang dapat mengelola pengguna.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight">Pengguna</h1>
          <p className="mt-1 text-sm text-muted">Kelola akun admin dan izin akses (RBAC).</p>
        </div>
        <Button data-testid="users-new" onClick={() => setShowCreate(true)}>
          + Buat Pengguna
        </Button>
      </div>

      <input
        type="search"
        data-testid="users-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari username atau nama..."
        className="w-full max-w-sm rounded border-2 border-carbon bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt"
      />

      {filtered.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-line p-10 text-center text-muted">
          Tidak ada pengguna yang cocok.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border-2 border-carbon bg-paper">
          <table className="w-full min-w-[620px] text-sm">
            <caption className="sr-only">Daftar pengguna admin</caption>
            <thead>
              <tr className="border-b border-line bg-carbon text-left text-paper">
                <th scope="col" className="px-4 py-3 font-bold">Username</th>
                <th scope="col" className="px-4 py-3 font-bold">Nama</th>
                <th scope="col" className="px-4 py-3 font-bold">Role</th>
                <th scope="col" className="px-4 py-3 font-bold">Izin Halaman</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} data-testid={`user-row-${u.username}`} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-mono font-bold">{u.username}</td>
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.role === "superadmin" ? "crimson" : "dark"}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.permissions.map((p) => (
                        <span key={p} className="rounded bg-asphalt/10 px-2 py-0.5 text-xs font-semibold">
                          {PERM_LABEL[p]}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CreateUserModal open={showCreate} onClose={() => setShowCreate(false)} onCreate={create} />
    </div>
  );
}

function CreateUserModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (u: AdminUser) => void;
}) {
  const [form, setForm] = useState<UserCreateInput>({
    username: "",
    name: "",
    password: "",
    role: "staff",
    permissions: [],
  });
  const [errors, setErrors] = useState<Partial<Record<keyof UserCreateInput, string>>>({});

  function togglePerm(p: Perm) {
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(p)
        ? f.permissions.filter((x) => x !== p)
        : [...f.permissions, p],
    }));
  }

  function handleCreate() {
    const parsed = userCreateSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof UserCreateInput;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    const data = parsed.data;
    const user: AdminUser = {
      id: crypto.randomUUID ? crypto.randomUUID() : `u-${Date.now()}`,
      username: data.username,
      password: data.password,
      name: data.name,
      role: data.role as Role,
      permissions: data.role === "superadmin" ? [...ALL_PERMS] : data.permissions,
    };
    onCreate(user);
    setForm({ username: "", name: "", password: "", role: "staff", permissions: [] });
    setErrors({});
    onClose();
  }

  const inputCls =
    "w-full rounded border-2 border-carbon bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt";

  return (
    <Modal open={open} onClose={onClose} title="Buat Pengguna" testId="user-modal" labelledBy="user-title">
      <div id="user-title" className="sr-only">Buat pengguna baru</div>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="u-username" className="text-sm font-semibold">Username</label>
            <input id="u-username" data-testid="user-form-username" className={inputCls} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="contoh.staff" />
            <FieldError message={errors.username} />
          </div>
          <div>
            <label htmlFor="u-name" className="text-sm font-semibold">Nama</label>
            <input id="u-name" data-testid="user-form-name" className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <FieldError message={errors.name} />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="u-password" className="text-sm font-semibold">Kata Sandi</label>
            <input id="u-password" type="text" data-testid="user-form-password" className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <FieldError message={errors.password} />
          </div>
          <div>
            <label htmlFor="u-role" className="text-sm font-semibold">Role</label>
            <select id="u-role" data-testid="user-form-role" className={inputCls} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              <option value="staff">Staff</option>
              <option value="superadmin">Super Admin</option>
            </select>
          </div>
        </div>

        <div>
          <span className="text-sm font-semibold">Izin Akses Halaman</span>
          <p className="text-xs text-muted">Centang halaman yang boleh dibuka pengguna ini.</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ALL_PERMS.map((p) => (
              <label key={p} className="flex items-center gap-2 rounded border border-line px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  data-testid={`user-perm-${p}`}
                  checked={form.role === "superadmin" || form.permissions.includes(p)}
                  disabled={form.role === "superadmin"}
                  onChange={() => togglePerm(p)}
                  className="accent-carbon"
                />
                {PERM_LABEL[p]}
              </label>
            ))}
          </div>
          {form.role === "superadmin" && (
            <p className="mt-1 text-xs text-muted">Super Admin otomatis memiliki semua izin.</p>
          )}
        </div>

        {Object.keys(errors).length > 0 && (
          <p className="text-sm text-crimson" role="alert">Perbaiki data yang ditandai.</p>
        )}

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>Batal</Button>
          <Button className="flex-1" data-testid="user-form-submit" onClick={handleCreate}>Buat</Button>
        </div>
      </div>
    </Modal>
  );
}
