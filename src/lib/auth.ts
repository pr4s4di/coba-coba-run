// Client-side authentication and Role-Based Access Control (RBAC).
//
// This is a deterministic simulation for the demo: credentials live in
// `localStorage` and sessions are stored per-tab. Route guards in the `/ordal`
// layout rely on this module for both the visible sidebar and the URL guard.

import { AdminUser, Session, LS_SESSION, LS_USERS, Perm } from "@/lib/types";
import { readStorageJSON, writeStorageJSON, removeStorage } from "@/lib/storage";

export function getSession(): Session | null {
  const s = readStorageJSON<Session>(LS_SESSION);
  if (!s) return null;
  if (typeof s.userId !== "string" || typeof s.username !== "string") return null;
  return s;
}

export function getUsers(): AdminUser[] {
  return readStorageJSON<AdminUser[]>(LS_USERS) ?? [];
}

export type LoginResult = { ok: true; session: Session } | { ok: false; error: string };

export function login(username: string, password: string): LoginResult {
  const users = getUsers();
  const user = users.find(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase(),
  );
  if (!user || user.password !== password) {
    return { ok: false, error: "Username atau kata sandi salah." };
  }
  const session: Session = {
    userId: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    permissions: user.role === "superadmin" ? ["dashboard", "participants", "racepack", "users"] : [...user.permissions],
    loginAt: new Date().toISOString(),
  };
  writeStorageJSON(LS_SESSION, session);
  return { ok: true, session };
}

export function logout(): void {
  removeStorage(LS_SESSION);
}

export function hasPermission(session: Session | null, page: Perm): boolean {
  if (!session) return false;
  return session.permissions.includes(page);
}
