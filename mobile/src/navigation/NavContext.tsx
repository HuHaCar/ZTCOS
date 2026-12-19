import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type Route =
  | { name: 'main' }
  | { name: 'plans' }
  | { name: 'checkin' }
  | { name: 'customerDetail'; customerId: string }
  | { name: 'newLead' }
  | { name: 'newPlan' }
  | { name: 'newFollow'; customerId?: string }
  | { name: 'reminders' }
  | { name: 'knowledge' }
  | { name: 'search' };

type NavContextValue = {
  stack: Route[];
  current: Route;
  push: (route: Route) => void;
  pop: () => void;
  resetTo: (route: Route) => void;
};

const NavContext = createContext<NavContextValue | null>(null);

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ name: 'main' }]);

  const push = useCallback((route: Route) => {
    setStack(prev => [...prev, route]);
  }, []);

  const pop = useCallback(() => {
    setStack(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const resetTo = useCallback((route: Route) => {
    setStack([route]);
  }, []);

  const value = useMemo(
    () => ({ stack, current: stack[stack.length - 1], push, pop, resetTo }),
    [stack, push, pop, resetTo],
  );

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav(): NavContextValue {
  const ctx = useContext(NavContext);
  if (!ctx) {
    throw new Error('useNav must be used inside NavProvider');
  }
  return ctx;
}
