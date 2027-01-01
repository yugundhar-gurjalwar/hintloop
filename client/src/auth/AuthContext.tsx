import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiError } from "../api";

export type User = { id: string; name: string; email: string; role: "student" | "instructor" };
type Credentials = { email: string; password: string };

type AuthValue = {
  user: User | null;
  /** "loading" until we know whether someone is signed in. */
  status: "loading" | "ready" | "error";
  login: (input: Credentials) => Promise<void>;
  register: (input: Credentials & { name: string }) => Promise<void>;
  logout: () => Promise<void>;
  retry: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthValue["status"]>("loading");

  // JavaScript can't read an httpOnly cookie, so we ask the API who is signed in.
  const loadUser = useCallback(async () => {
    setStatus("loading");
    try {
      const data = await api<{ user: User }>("GET", "/auth/me");
      setUser(data.user);
      setStatus("ready");
    } catch (err) {
      setUser(null);
      // 401 is a normal answer here: nobody is signed in.
      setStatus(err instanceof ApiError && err.status === 401 ? "ready" : "error");
    }
  }, []);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  const value = useMemo<AuthValue>(() => {
    const login = async (input: Credentials) => {
      const data = await api<{ user: User }>("POST", "/auth/login", input);
      setUser(data.user);
    };
    return {
      user,
      status,
      login,
      register: async (input) => {
        await api("POST", "/auth/register", input);
        await login({ email: input.email, password: input.password });
      },
      logout: async () => {
        await api("POST", "/auth/logout");
        setUser(null);
      },
      retry: loadUser,
    };
  }, [user, status, loadUser]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
