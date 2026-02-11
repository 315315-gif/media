import React, { createContext, useContext, useMemo, useState } from 'react';

type AdminSessionContextValue = {
  isAdminUnlocked: boolean;
  unlockAdmin: () => void;
  lockAdmin: () => void;
};

const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

export function AdminSessionProvider({ children }: { children: React.ReactNode }) {
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  const value = useMemo<AdminSessionContextValue>(
    () => ({
      isAdminUnlocked,
      unlockAdmin: () => setIsAdminUnlocked(true),
      lockAdmin: () => setIsAdminUnlocked(false),
    }),
    [isAdminUnlocked]
  );

  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}

export function useAdminSession() {
  const ctx = useContext(AdminSessionContext);
  if (!ctx) throw new Error('useAdminSession must be used within AdminSessionProvider');
  return ctx;
}
