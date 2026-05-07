'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type User = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  role: string;
  phone?: string | null;
  industry?: string | null;
  website?: string | null;
  location?: string | null;
  gstNumber?: string | null;
  onboardingCompleted?: boolean | null;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  activeRole: "vendor" | "client";
  setActiveRole: (role: "vendor" | "client") => void;
  login: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  activeRole: "vendor",
  setActiveRole: () => { },
  login: () => { },
  updateUser: () => { },
  logout: () => { },
});

export type { User };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeRole, setActiveRoleState] = useState<"vendor" | "client">("vendor");

  useEffect(() => {
    // Check for stored token on mount
    const storedToken = localStorage.getItem('crewly_token');
    const storedUser = localStorage.getItem('crewly_user');
    const storedRole = localStorage.getItem('crewly_active_role');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      if (storedRole === "client" || storedRole === "vendor") {
        setActiveRoleState(storedRole);
      } else {
        setActiveRoleState(parsedUser.role === "client" ? "client" : "vendor");
      }
    }
    setIsLoading(false);
  }, []);

  const setActiveRole = useCallback((role: "vendor" | "client") => {
    setActiveRoleState(role);
    localStorage.setItem('crewly_active_role', role);
  }, []);

  const login = useCallback((newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    setActiveRoleState(newUser.role === "client" ? "client" : "vendor");
    localStorage.setItem('crewly_token', newToken);
    localStorage.setItem('crewly_user', JSON.stringify(newUser));
    localStorage.setItem('crewly_active_role', newUser.role === "client" ? "client" : "vendor");
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('crewly_user', JSON.stringify(updatedUser));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('crewly_token');
    localStorage.removeItem('crewly_user');
    localStorage.removeItem('crewly_active_role');
    
    // Also clear the httpOnly session cookie via backend
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    // Remove /trpc and any trailing slashes to get the clean base domain
    const baseUrl = apiUrl.replace(/\/trpc\/?$/, '').replace(/\/+$/, '');
    fetch(`${baseUrl}/trpc/auth.logout`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }).catch((err) => console.warn('[logout] failed to clear server session:', err)); // fire-and-forget
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, activeRole, setActiveRole, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
