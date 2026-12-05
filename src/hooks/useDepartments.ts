import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "../lib/axios";

export type Department = {
  id: number;
  name: string;
  description: string;
};

export type DepartmentListResponse = {
  data: Department[];
};

export type DepartmentTableItem = Department & {
  employee_count: number;
  created_at: string;
  updated_at: string;
};

export type DepartmentListMeta = {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
};

export type DepartmentTableResponse = {
  data: DepartmentTableItem[];
  meta: DepartmentListMeta;
};

export type DepartmentListParams = {
  page?: number;
  page_size?: number;
  search?: string;
};

export type CreateDepartmentPayload = {
  name: string;
  description?: string;
};

export type DepartmentPatch = CreateDepartmentPayload & {
  id: number;
};

export const useDepartments = () =>
  useQuery({
    queryKey: ["departments", "dropdown"],
    queryFn: async () =>
      (await api.get<DepartmentListResponse>("/departments/dropdown")).data,
  });

export const useDepartmentList = (params: DepartmentListParams = {}) =>
  useQuery({
    queryKey: ["departments", "list", params],
    queryFn: async () =>
      (await api.get<DepartmentTableResponse>("/departments", { params })).data,
    placeholderData: keepPreviousData,
  });

export function useCreateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateDepartmentPayload) =>
      (await api.post<{ data: DepartmentTableItem }>("/departments", body)).data
        .data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["departments"] });
    },
  });
}

export function useSaveDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: DepartmentPatch) =>
      (
        await api.patch<{ data: DepartmentTableItem }>(
          `/departments/${id}`,
          body,
        )
      ).data.data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["departments"] });
    },
  });
}

export function useDeleteDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) =>
      (await api.delete<{ data: { id: number } }>(`/departments/${id}`)).data
        .data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["departments"] });
    },
  });
}
