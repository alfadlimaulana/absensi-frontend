import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "../lib/axios";

export type EmployeeRole = {
  id: number;
  name: string;
};

export type EmployeeDepartment = {
  id: number;
  name: string;
};

export type Employee = {
  id: string;
  employee_number: string;
  full_name: string;
  email: string;
  phone: string;
  hire_date: string;
  employment_status: string;
  is_active: boolean;
  role: EmployeeRole;
  department: EmployeeDepartment | null;
};

export type EmployeeListMeta = {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
};

export type EmployeeListResponse = {
  data: Employee[];
  meta: EmployeeListMeta;
};

export type EmployeeListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  department_id?: number;
  employment_status?: string;
  is_active?: boolean;
};

export type EmployeePatch = {
  id: string;
  employee_number?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  department_id?: number;
  role_id?: number;
  hire_date?: string;
  employment_status?: string;
  is_active?: boolean;
};

export type CreateEmployeePayload = {
  employee_number: string;
  full_name: string;
  email: string;
  phone: string;
  department_id: number;
  role_id?: number;
  hire_date: string;
  employment_status: string;
  initial_password: string;
};

export type CreatedEmployee = Employee & {
  created_at: string;
};

export const useEmployees = (params: EmployeeListParams = {}) =>
  useQuery({
    queryKey: ["employees", params],
    queryFn: async () =>
      (await api.get<EmployeeListResponse>("/employees", { params })).data,
    placeholderData: keepPreviousData,
  });

export const useEmployee = (id: string | null) =>
  useQuery({
    queryKey: ["employees", "detail", id],
    queryFn: async () =>
      (await api.get<{ data: Employee }>(`/employees/${id}`)).data.data,
    enabled: !!id,
  });

export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateEmployeePayload) =>
      (await api.post<{ data: CreatedEmployee }>("/employees", body)).data.data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
      qc.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

export function useSaveEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: EmployeePatch) =>
      (await api.patch<{ data: Employee }>(`/employees/${id}`, body)).data.data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
      qc.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

export function useSetEmployeeActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) =>
      (
        await api.patch<{ data: Employee }>(`/employees/${id}`, {
          is_active,
        })
      ).data.data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
      qc.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}
