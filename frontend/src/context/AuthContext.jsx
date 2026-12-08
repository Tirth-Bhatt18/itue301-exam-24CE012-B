import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot-session';
const emptySession = { user: null, token: null, role: null };

function readSession() {
  try {
    const savedSession = localStorage.getItem(STORAGE_KEY);
    return savedSession ? JSON.parse(savedSession) : emptySession;
  } catch (error) {
    console.error(`Unable to read the saved session: ${error.message}`);
    return emptySession;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  function login(token, user) {
    const nextSession = { user, token, role: user.role };
    setSession(nextSession);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    } catch (error) {
      console.error(`Unable to save the session: ${error.message}`);
    }
  }

  function logout() {
    setSession(emptySession);

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error(`Unable to clear the saved session: ${error.message}`);
    }
  }

  return (
    <AuthContext.Provider value={{ ...session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
