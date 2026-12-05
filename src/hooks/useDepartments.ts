import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/axios";

export type Department = {
  id: number;
  name: string;
  description: string;
};

export type DepartmentListResponse = {
  data: Department[];
};

export const useDepartments = () =>
  useQuery({
    queryKey: ["departments"],
    queryFn: async () =>
      (await api.get<DepartmentListResponse>("/departments/dropdown")).data,
  });
