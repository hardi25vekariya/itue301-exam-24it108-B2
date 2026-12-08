import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  USER: 'medislot_user',
  TOKEN: 'medislot_token',
  ROLE: 'medislot_role',
};

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.TOKEN) || null);
  const [role, setRole] = useState(() => localStorage.getItem(STORAGE_KEYS.ROLE) || null);

  const login = (userData, authToken, userRole) => {
    const resolvedUser = userData || null;
    const resolvedToken = authToken || null;
    const resolvedRole = userRole || userData?.role || null;

    setUser(resolvedUser);
    setToken(resolvedToken);
    setRole(resolvedRole);

    if (resolvedUser) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(resolvedUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }

    if (resolvedToken) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, resolvedToken);
    } else {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
    }

    if (resolvedRole) {
      localStorage.setItem(STORAGE_KEYS.ROLE, resolvedRole);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ROLE);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
  };

  const value = {
    user,
    token,
    role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
