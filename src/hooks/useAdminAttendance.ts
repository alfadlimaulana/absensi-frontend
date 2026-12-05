import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "../lib/axios";

export type AdminAttendanceEmployee = {
  id: string;
  employee_number: string;
  full_name: string;
  department: { id: number; name: string } | null;
};

export type AdminRow = {
  id: string;
  employee: AdminAttendanceEmployee;
  work_date: string;
  attendance_at: string;
  notes: string | null;
  photo_url: string;
};

export type AdminAttendanceMeta = {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
};

export type AdminAttendanceResponse = {
  data: AdminRow[];
  meta: AdminAttendanceMeta;
};

export type AdminAttendanceParams = {
  page?: number;
  page_size?: number;
  employee_id?: string;
  department_id?: number;
  from_date?: string;
  to_date?: string;
};

export const useAdminAttendance = (params: AdminAttendanceParams = {}) =>
  useQuery({
    queryKey: ["admin", "attendance", params],
    queryFn: async () =>
      (await api.get<AdminAttendanceResponse>("/attendances", { params }))
        .data,
    placeholderData: keepPreviousData,
  });
