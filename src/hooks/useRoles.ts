import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/axios";

export type Role = {
  id: number;
  name: string;
  description: string;
};

export type RoleListResponse = {
  data: Role[];
};

export const useRoles = () =>
  useQuery({
    queryKey: ["roles"],
    queryFn: async () =>
      (await api.get<RoleListResponse>("/roles")).data,
  });
