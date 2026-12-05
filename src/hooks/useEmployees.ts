import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/axios";

export type Employee = {
  id: string;
  name: string;
  email: string;
  department: string | null;
  role: "employee" | "admin";
  is_active: boolean;
};

export type EmployeePatch = {
  id?: string; // present = update, absent = create
  name?: string;
  email?: string;
  department?: string | null;
  password?: string;
  is_active?: boolean;
};

export const useEmployees = () =>
  useQuery({
    queryKey: ["admin", "employees"],
    queryFn: async () => (await api.get<Employee[]>("/admin/employees")).data,
  });

export function useSaveEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: EmployeePatch) =>
      id
        ? (await api.patch<Employee>(`/admin/employees/${id}`, body)).data
        : (await api.post<Employee>("/admin/employees", body)).data,
    // Invalidates everything under "admin" so the daily attendance list stays in sync too
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}
