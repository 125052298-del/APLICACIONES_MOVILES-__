import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import {
  createFirstAdmin,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/database';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const db = useSQLiteContext();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getCurrentUser(db)
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [db]);

  const register = useCallback(async (credentials) => {
    const currentUser = await registerUser(db, credentials);
    setUser(currentUser);
    return currentUser;
  }, [db]);

  const login = useCallback(async (credentials) => {
    const currentUser = await loginUser(db, credentials);
    setUser(currentUser);
    return currentUser;
  }, [db]);

  const createAdmin = useCallback(async (credentials) => {
    const currentUser = await createFirstAdmin(db, credentials);
    setUser(currentUser);
    return currentUser;
  }, [db]);

  const refreshUser = useCallback(async () => {
    const currentUser = await getCurrentUser(db);
    setUser(currentUser);
    return currentUser;
  }, [db]);

  const logout = useCallback(async () => {
    await logoutUser(db);
    setUser(null);
  }, [db]);

  const value = useMemo(
    () => ({ user, ready, error, register, login, createAdmin, refreshUser, logout }),
    [user, ready, error, register, login, createAdmin, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return value;
}
