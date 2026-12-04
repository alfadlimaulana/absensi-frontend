import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/axios";

export type AttendanceRecord = {
  id: string;
  date: string; // YYYY-MM-DD
  check_in_at: string | null; // ISO string, stamped by the server
  check_out_at: string | null;
  photo_url: string | null;
};

export const useToday = () =>
  useQuery({
    queryKey: ["attendance", "today"],
    queryFn: async () =>
      (await api.get<AttendanceRecord | null>("/attendance/today")).data,
  });

export const useHistory = () =>
  useQuery({
    queryKey: ["attendance", "history"],
    queryFn: async () =>
      (
        await api.get<AttendanceRecord[]>("/attendance", {
          params: { limit: 7 },
        })
      ).data,
  });

export function useAttendanceAction(kind: "check-in" | "check-out") {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (photo: File) => {
      const form = new FormData();
      form.append("photo", photo);
      // Reference only: the backend should use its own clock as the source of truth.
      form.append("captured_at", new Date().toISOString());
      return (await api.post(`/attendance/${kind}`, form)).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}
