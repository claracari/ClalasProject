import { createContext, useContext, useState } from 'react';
import { api, encodeCredentials } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Benutzer aus dem localStorage laden, damit man nach einem Reload eingeloggt bleibt
  const [user, setUser] = useState(() => localStorage.getItem('username'));

  async function login(username, password) {
    const auth = encodeCredentials(username, password);
    const me = await api.me(auth);
    localStorage.setItem('auth', auth);
    localStorage.setItem('username', me.username);
    setUser(me.username);
  }

  function logout() {
    localStorage.removeItem('auth');
    localStorage.removeItem('username');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}