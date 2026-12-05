import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, loadSession, saveSession } from "./api.js";
import { go } from "./router.jsx";
import { useToast } from "./components/ui.jsx";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);
  const toast = useToast();

  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/api/users/login", { email, password });
    const next = { token: data.token, user: data.user };
    saveSession(next);
    setSession(next);
    return next.user;
  }, []);

  const register = useCallback(
    async (form) => {
      await api.post("/api/users/register", form);
      return login(form.email, form.password);
    },
    [login],
  );

  const logout = useCallback(() => {
    saveSession(null);
    setSession(null);
    go("/");
  }, []);

  // The API clears the session and fires this when a token has expired.
  useEffect(() => {
    const onExpired = () => {
      setSession(null);
      toast("Your session expired. Log in again to continue.", "error");
      go("/login");
    };
    window.addEventListener("petcare-expired", onExpired);
    return () => window.removeEventListener("petcare-expired", onExpired);
  }, [toast]);

  const value = useMemo(
    () => ({
      user: session?.user || null,
      isAdmin: session?.user?.role === "ADMIN",
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
