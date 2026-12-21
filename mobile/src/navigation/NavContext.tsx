import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type Route =
  | { name: 'main' }
  | { name: 'plans' }
  | { name: 'checkin'; customerId?: number | string }
  | { name: 'customerDetail'; customerId: number | string }
  | { name: 'customerEdit'; customerId: number | string }
  | { name: 'newLead' }
  | { name: 'newPlan'; planId?: number | string }
  | { name: 'newFollow'; customerId?: number | string }
  | { name: 'newReminder' }
  | { name: 'reminders' }
  | { name: 'knowledge' }
  | { name: 'search'; initialQuery?: string }
  | { name: 'scan'; mode: 'customer' | 'checkin' }
  | { name: 'notifications' };

type NavContextValue = {
  stack: Route[];
  current: Route;
  push: (route: Route) => void;
  replace: (route: Route) => void;
  pop: () => void;
  resetTo: (route: Route) => void;
};

const NavContext = createContext<NavContextValue | null>(null);

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ name: 'main' }]);

  const push = useCallback((route: Route) => {
    setStack(prev => [...prev, route]);
  }, []);

  const replace = useCallback((route: Route) => {
    setStack(prev => [...prev.slice(0, -1), route]);
  }, []);

  const pop = useCallback(() => {
    setStack(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const resetTo = useCallback((route: Route) => {
    setStack([route]);
  }, []);

  const value = useMemo(
    () => ({ stack, current: stack[stack.length - 1], push, replace, pop, resetTo }),
    [stack, push, replace, pop, resetTo],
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
