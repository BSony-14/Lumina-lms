"use client"

import React, { createContext, useContext, useState, type ReactNode, type ReactElement } from 'react';

export type UserRole = 'student' | 'mentor' | 'admin';

interface RoleContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }): ReactElement {
  const [role, setRole] = useState<UserRole>('student');
  return React.createElement(
    RoleContext.Provider,
    { value: { role, setRole } },
    children
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used within a RoleProvider');
  return ctx;
}
