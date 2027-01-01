import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getLowStockProducts, initDatabase } from '../database/db';

const AppContext = createContext({
  isReady: false,
  dbError: null,
  lowStockCount: 0,
  refreshTrigger: 0,
  triggerRefresh: () => {},
  retryInit: () => {},
});

export function AppProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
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
      await initDatabase();
      await loadLowStockCount();
      setIsReady(true);
    } catch (err) {
      setDbError(err?.message || 'Failed to initialize local database.');
    }
  }, [loadLowStockCount]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const triggerRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
    loadLowStockCount();
  }, [loadLowStockCount]);

  return (
    <AppContext.Provider
      value={{
        isReady,
        dbError,
        lowStockCount,
        refreshTrigger,
        triggerRefresh,
        retryInit: initialize,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
