import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getLowStockProducts, initDatabase } from '../database/db';
import {
  loginUser,
  logoutUser,
  registerUser,
  restoreSession,
} from '../services/auth';

const AppContext = createContext({
  isReady: false,
  authLoading: true,
  user: null,
  dbError: null,
  lowStockCount: 0,
  refreshTrigger: 0,
  triggerRefresh: () => {},
  retryInit: () => {},
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
});

export function AppProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [dbError, setDbError] = useState(null);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadLowStockCount = useCallback(async () => {
    try {
      const items = await getLowStockProducts();
      setLowStockCount(items.length);
    } catch {
      // ignore badge count error
    }
  }, []);

  const initialize = useCallback(async () => {
    try {
      setDbError(null);
      setAuthLoading(true);
      await initDatabase();
      const restoredUser = await restoreSession();
      setUser(restoredUser);
      await loadLowStockCount();
      setIsReady(true);
    } catch (err) {
      setDbError(err?.message || 'Failed to initialize local database.');
    } finally {
      setAuthLoading(false);
    }
  }, [loadLowStockCount]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const triggerRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
    loadLowStockCount();
  }, [loadLowStockCount]);

  const signIn = useCallback(async ({ email, password, rememberMe }) => {
    const loggedInUser = await loginUser({ email, password, rememberMe });
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const signUp = useCallback(async ({ fullName, email, password }) => {
    const registeredUser = await registerUser({ fullName, email, password });
    setUser(registeredUser);
    return registeredUser;
  }, []);

  const signOut = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        isReady,
        authLoading,
        user,
        dbError,
        lowStockCount,
        refreshTrigger,
        triggerRefresh,
        retryInit: initialize,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
