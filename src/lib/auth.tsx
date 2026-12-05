import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "./axios";

type AuthEmployee = {
  id: string;
  employee_number: string;
  full_name: string;
  email: string;
  role: { id: number; name: string };
  department: { id: number; name: string } | null;
};

type LoginResponseData = {
  access_token: string;
  token_type: string;
  expires_in: number;
  employee: AuthEmployee;
};

export type User = {
  id: string;
  employee_number: string;
  full_name: string;
  name: string;
  email: string;
  role: "employee" | "admin";
  role_name: string;
  department: { id: number; name: string } | null;
};

function toUser(emp: AuthEmployee): User {
  return {
    id: emp.id,
    employee_number: emp.employee_number,
    full_name: emp.full_name,
    name: emp.full_name,
    email: emp.email,
    role: emp.role.name === "HRD_ADMIN" ? "admin" : "employee",
    role_name: emp.role.name,
    department: emp.department,
  };
}

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem("token"));

  // Restore the session from a saved token
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api
      .get<{ data: AuthEmployee }>("/auth/me")
      .then((res) => setUser(toUser(res.data.data)))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<{ data: LoginResponseData }>("/auth/login", {
      email,
      password,
    });
    const { access_token, employee } = res.data.data;
    localStorage.setItem("token", access_token);
    const nextUser = toUser(employee);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    qc.clear(); // don't leave the previous person's data in the cache
    setUser(null);
  }, [qc]);

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
