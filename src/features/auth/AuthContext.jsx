import { createContext, useContext, useState } from "react";
import { loginRequest, superLoginRequest } from "./authApi";

const AuthContext = createContext(null);
const STORAGE_KEY = "seaman_auth";

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStored);

  async function save(result) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    setSession(result);
  }

  const login = async (credentials) => save(await loginRequest(credentials));
  const superLogin = async (credentials) => save(await superLoginRequest(credentials));

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  function updateCompany(company) {
    if (!session) return;
    const next = { ...session, company };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  }

  return (
    <AuthContext.Provider
        value={{ session, user: session?.user, company: session?.company, updateCompany, login, superLogin, logout }}
      >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);