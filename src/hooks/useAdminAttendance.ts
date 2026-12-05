import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/axios";

export type AdminRow = {
  employee_id: string;
  name: string;
  department: string | null;
  check_in_at: string | null;
  check_out_at: string | null;
  check_in_photo_url: string | null;
  check_out_photo_url: string | null;
};

// Returns ALL employees for the date (null times = not checked in),
// so "Belum absen" can be derived on the client.
export const useAdminAttendance = (date: string) =>
  useQuery({
    queryKey: ["admin", "attendance", date],
    queryFn: async () =>
      (await api.get<AdminRow[]>("/admin/attendance", { params: { date } }))
        .data,
  });
