"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "ledgerlab_bearer_token";

type TokenContextValue = {
  token: string;
  setToken: (value: string) => void;
  ready: boolean;
};

const TokenContext = createContext<TokenContextValue | null>(null);

export function TokenProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setTokenState(saved);
    } catch {
      // ignore
    }
    setReady(true);
  }, []);

  const setToken = useCallback((value: string) => {
    setTokenState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({ token, setToken, ready }),
    [token, setToken, ready],
  );

  return (
    <TokenContext.Provider value={value}>{children}</TokenContext.Provider>
  );
}

export function useApiToken() {
  const ctx = useContext(TokenContext);
  if (!ctx) {
    throw new Error("useApiToken must be used within TokenProvider");
  }
  return ctx;
}
