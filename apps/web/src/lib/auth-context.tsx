'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from './api-client';
import { UserDto, WorkspaceDto } from '@nexora/shared';

interface AuthContextType {
  user: UserDto | null;
  currentWorkspace: WorkspaceDto | null;
  workspaces: WorkspaceDto[];
  isLoading: boolean;
  login: (tokens: { accessToken: string; refreshToken: string }, user: UserDto) => Promise<void>;
  logout: () => Promise<void>;
  setCurrentWorkspace: (workspace: WorkspaceDto) => void;
  refreshUserData: () => Promise<void>;
  refreshWorkspaces: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceDto[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUserData = async () => {
    try {
      const userData = await api.get<UserDto>('/auth/me');
      setUser(userData);
      localStorage.setItem('nexora_user', JSON.stringify(userData));
    } catch (err) {
      setUser(null);
    }
  };

  const refreshWorkspaces = async () => {
    try {
      const list = await api.get<WorkspaceDto[]>('/workspaces');
      setWorkspaces(list);
      if (list.length > 0) {
        const savedSlug = localStorage.getItem('nexora_active_workspace');
        const active = list.find((w) => w.slug === savedSlug) || list[0];
        setCurrentWorkspace(active);
        localStorage.setItem('nexora_active_workspace', active.slug);
      }
    } catch (err) {
      setWorkspaces([]);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const savedUser = localStorage.getItem('nexora_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {}
      }

      const token = localStorage.getItem('nexora_access_token');
      if (token) {
        await Promise.all([refreshUserData(), refreshWorkspaces()]);
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (tokens: { accessToken: string; refreshToken: string }, userData: UserDto) => {
    api.setTokens(tokens.accessToken, tokens.refreshToken);
    setUser(userData);
    localStorage.setItem('nexora_user', JSON.stringify(userData));
    await refreshWorkspaces();
  };

  const logout = async () => {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('nexora_refresh_token') : null;
    try {
      await api.post('/auth/logout', refreshToken ? { refreshToken } : {});
    } catch {}
    api.clearTokens();
    setUser(null);
    setWorkspaces([]);
    setCurrentWorkspace(null);
    window.location.href = '/login';
  };

  const handleSetWorkspace = (workspace: WorkspaceDto) => {
    setCurrentWorkspace(workspace);
    localStorage.setItem('nexora_active_workspace', workspace.slug);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        currentWorkspace,
        workspaces,
        isLoading,
        login,
        logout,
        setCurrentWorkspace: handleSetWorkspace,
        refreshUserData,
        refreshWorkspaces,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
