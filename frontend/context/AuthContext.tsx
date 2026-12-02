"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI, setAuthToken, removeAuthToken, getAuthToken } from "@/lib/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "business" | "user";
  phone?: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  business: any | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (payload: any) => Promise<any>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<any | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = () => {
    removeAuthToken();
    setTokenState(null);
    setUser(null);
    setBusiness(null);
  };

  // Load existing session on initial mount & listen for expired/invalidated tokens
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);

    const savedToken = getAuthToken();
    if (savedToken) {
      setTokenState(savedToken);
      authAPI
        .getMe()
        .then((res) => {
          if (res.success && res.user) {
            setUser(res.user);
            setBusiness(res.business || null);
          } else {
            clearSession();
          }
        })
        .catch(() => {
          clearSession();
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }

    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      if (res.success && res.token) {
        setAuthToken(res.token);
        setTokenState(res.token);
        setUser(res.user);
        setBusiness(res.business || null);
        return res;
      }
      throw new Error(res.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: any) => {
    setIsLoading(true);
    try {
      const res = await authAPI.register(payload);
      if (res.success && res.token) {
        setAuthToken(res.token);
        setTokenState(res.token);
        setUser(res.user);
        setBusiness(res.business || null);
        return res;
      }
      throw new Error(res.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setIsLoading(true);
    clearSession();
    if (typeof window !== "undefined") {
      window.location.replace("/");
    }
  };

  const refreshUser = async () => {
    try {
      const res = await authAPI.getMe();
      if (res.success && res.user) {
        setUser(res.user);
        setBusiness(res.business || null);
      }
    } catch (e) {
      console.error("Failed to refresh user:", e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        token,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
