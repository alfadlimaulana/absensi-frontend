import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "../lib/axios";

export type MyAttendanceRecord = {
  id: string;
  work_date: string; // YYYY-MM-DD (Asia/Jakarta)
  attendance_at: string; // ISO timestamp
  notes: string | null;
  photo_url: string;
};

export type CreatedAttendance = MyAttendanceRecord & {
  employee_id: string;
};

export type AttendanceListMeta = {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
};

export type MyAttendanceListResponse = {
  data: MyAttendanceRecord[];
  meta: AttendanceListMeta;
};

export type MyAttendanceParams = {
  page?: number;
  page_size?: number;
  from_date?: string;
  to_date?: string;
};

export type SubmitAttendanceInput = {
  photo: File;
  notes?: string;
};

function todayJakartaDate(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

export function useTodayAttendance() {
  const today = todayJakartaDate();
  return useQuery({
    queryKey: ["attendances", "me", "today", today],
    queryFn: async () => {
      const res = await api.get<MyAttendanceListResponse>("/attendances/me", {
        params: { from_date: today, to_date: today, page: 1, page_size: 1 },
      });
      return res.data.data[0] ?? null;
    },
  });
}

export const useMyAttendanceHistory = (params: MyAttendanceParams = {}) =>
  useQuery({
    queryKey: ["attendances", "me", "history", params],
    queryFn: async () =>
      (await api.get<MyAttendanceListResponse>("/attendances/me", { params }))
        .data,
    placeholderData: keepPreviousData,
  });

export function useSubmitAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ photo, notes }: SubmitAttendanceInput) => {
      const form = new FormData();
      form.append("photo", photo);
      const trimmedNotes = notes?.trim();
      if (trimmedNotes) {
        form.append("notes", trimmedNotes);
      }
      return (
        await api.post<{ data: CreatedAttendance }>("/attendances", form)
      ).data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendances"] }),
  });
}
