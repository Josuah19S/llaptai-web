"use client";

/* eslint-disable react-hooks/set-state-in-effect -- el hook sincroniza el estado
   React con un sistema externo (localStorage): carga al montar, guarda en cada
   cambio y escucha el evento storage entre pestañas. */
import { useCallback, useEffect, useState } from "react";
import type { Session } from "@/types";
import {
  SESSIONS_KEY,
  MAX_SESSIONS,
  addMessage as addMessageTo,
  createSession,
  deleteSession,
  loadSessions,
  renameSession,
  saveSessions,
} from "@/lib/sessions";

// Estado React sobre localStorage: carga al montar, persiste en cada cambio
// y sincroniza entre pestañas.
export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);

  // Carga inicial (en efecto para no desajustar la hidratación SSR/cliente).
  useEffect(() => {
    const loaded = loadSessions();
    setSessions(loaded);
    setActiveId(loaded[0]?.id ?? null);
    setHydrated(true);
  }, []);

  // Persiste en cada cambio; si la cuota está llena, avisa sin perder la sesión.
  useEffect(() => {
    if (!hydrated) return;
    try {
      saveSessions(sessions);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [sessions, hydrated]);

  // Sincronización entre pestañas (3 líneas de spec opcional).
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== SESSIONS_KEY) return;
      const loaded = loadSessions();
      setSessions(loaded);
      setActiveId((prev) =>
        prev && loaded.some((s) => s.id === prev) ? prev : (loaded[0]?.id ?? null),
      );
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Mantiene una sesión activa válida cuando se elimina la actual.
  useEffect(() => {
    if (!activeId && sessions.length > 0) setActiveId(sessions[0].id);
  }, [activeId, sessions]);

  const create = useCallback((model = "") => {
    const session = createSession(model);
    setSessions((prev) => [session, ...prev].slice(0, MAX_SESSIONS));
    setActiveId(session.id);
    return session;
  }, []);

  const rename = useCallback((id: string, title: string) => {
    setSessions((prev) => renameSession(prev, id, title));
  }, []);

  const remove = useCallback((id: string) => {
    setSessions((prev) => deleteSession(prev, id));
    setActiveId((prev) => (prev === id ? null : prev));
  }, []);

  const select = useCallback((id: string) => setActiveId(id), []);

  const addMessage = useCallback((id: string, message: Session["messages"][number]) => {
    setSessions((prev) => addMessageTo(prev, id, message));
  }, []);

  const setModel = useCallback((id: string, model: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id && s.model !== model ? { ...s, model } : s)),
    );
  }, []);

  const activeSession = sessions.find((s) => s.id === activeId) ?? null;

  return {
    sessions,
    activeId,
    activeSession,
    create,
    rename,
    remove,
    select,
    addMessage,
    setModel,
    storageError,
  };
}
