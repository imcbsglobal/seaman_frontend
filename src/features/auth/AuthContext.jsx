import { createContext, useContext, useState, useCallback } from "react";
import { loginRequest, superLoginRequest, refreshTokenRequest } from "./authApi";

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

  /**
   * Refresh the access token using the stored refresh token.
   * On success, both tokens are rotated (new pair returned).
   * On failure, user must log in again.
   */
  const refreshAccessToken = useCallback(async () => {
    if (!session?.refresh_token) {
      return false;
    }

    try {
      const result = await refreshTokenRequest(session.refresh_token);
      await save({
        ...session,
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      return true;
    } catch (error) {
      console.error("Token refresh failed:", error);
      // Refresh token expired or invalid, force logout
      logout();
      return false;
    }
  }, [session]);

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
      value={{
        session,
        user: session?.user,
        company: session?.company,
        currencyCode: session?.company?.currencyCode,
        updateCompany,
        login,
        superLogin,
        logout,
        refreshAccessToken,
        accessToken: session?.access_token,
        refreshToken: session?.refresh_token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);