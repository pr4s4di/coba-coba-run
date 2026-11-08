// Client data hooks. Every reader is mount-safe so the server render never
// touches `localStorage` (zero hydration mismatch). Components render a
// skeleton while `hydrated` is still false.

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AdminUser,
  LS_PARTICIPANTS,
  LS_USERS,
  Participant,
  RacePackStatus,
  Session,
} from "@/lib/types";
import { readStorageJSON, writeStorageJSON } from "@/lib/storage";
import { seedIfNeeded } from "@/lib/seeder";
import { hasPermission, login as doLogin, logout as doLogout } from "@/lib/auth";
import { Perm } from "@/lib/types";

/** true once the component has mounted on the client. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

export interface ParticipantsApi {
  participants: Participant[];
  loading: boolean;
  error: string | null;
  add: (p: Participant) => void;
  update: (id: string, patch: Partial<Participant>) => void;
  setRacePack: (id: string, status: RacePackStatus, collector: string) => void;
}

export function useParticipants(): ParticipantsApi {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const inited = useRef(false);

  const refresh = useCallback(() => {
    const list = readStorageJSON<Participant[]>(LS_PARTICIPANTS);
    if (!Array.isArray(list)) {
      setError("Gagal membaca data peserta.");
      setLoading(false);
      return;
    }
    setError(null);
    setParticipants(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (inited.current) return;
    inited.current = true;
    seedIfNeeded();
    refresh();
  }, [refresh]);

  const commit = useCallback((next: Participant[]) => {
    setParticipants(next);
    writeStorageJSON(LS_PARTICIPANTS, next);
  }, []);

  const add = useCallback(
    (p: Participant) => commit([...participants, p]),
    [participants, commit],
  );

  const update = useCallback(
    (id: string, patch: Partial<Participant>) => {
      commit(participants.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    },
    [participants, commit],
  );

  const setRacePack = useCallback(
    (id: string, status: RacePackStatus, collector: string) => {
      commit(
        participants.map((p) =>
          p.id === id
            ? {
                ...p,
                racePackStatus: status,
                racePackCollectedAt: status === "Collected" ? new Date().toISOString() : null,
                racePackCollector: status === "Collected" ? collector : null,
              }
            : p,
        ),
      );
    },
    [participants, commit],
  );

  return { participants, loading, error, add, update, setRacePack };
}

export interface SessionApi {
  session: Session | null;
  loading: boolean;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  can: (page: Perm) => boolean;
}

export function useSession(): SessionApi {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedIfNeeded();
    setSession(readStorageJSON<Session>("coba_run_session"));
    setLoading(false);
  }, []);
  const login = useCallback((username: string, password: string) => {
    const res = doLogin(username, password);
    if (res.ok) {
      setSession(res.session);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  }, []);

  const logout = useCallback(() => {
    doLogout();
    setSession(null);
  }, []);

  const can = useCallback((page: Perm) => hasPermission(session, page), [session]);

  return { session, loading, login, logout, can };
}

export function useUsers(): {
  users: AdminUser[];
  loading: boolean;
  create: (u: AdminUser) => void;
} {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedIfNeeded();
    const list = readStorageJSON<AdminUser[]>(LS_USERS) ?? [];
    setUsers(list);
    setLoading(false);
  }, []);

  const create = useCallback((u: AdminUser) => {
    setUsers((prev) => {
      const next = [...prev, u];
      writeStorageJSON(LS_USERS, next);
      return next;
    });
  }, []);

  return { users, loading, create };
}
