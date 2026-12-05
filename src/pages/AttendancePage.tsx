import axios from "axios";
import { useState } from "react";
import LiveClock from "../components/LiveClock";
import PhotoCapture from "../components/PhotoCapture";
import {
  useMyAttendanceHistory,
  useSubmitAttendance,
  useTodayAttendance,
} from "../hooks/useAttendance";
import { useAuth } from "../lib/auth";
import { errorMessage } from "../lib/axios";

const fmtTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--:--";

const fmtDay = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

function submitErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const serverMessage = err.response?.data?.message;
    if (typeof serverMessage === "string" && serverMessage.trim()) {
      return serverMessage;
    }
    switch (err.response?.status) {
      case 400:
        return "Foto wajib diunggah atau format formulir tidak valid.";
      case 409:
        return "Kamu sudah mengirimkan absen untuk hari ini.";
      case 413:
        return "Ukuran foto melebihi batas maksimal 10 MB.";
      case 415:
        return "Format foto harus JPEG, PNG, atau WebP.";
      case 422:
        return "Gambar tidak valid atau tidak dapat diproses.";
    }
  }
  return errorMessage(err);
}

export default function AttendancePage() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState(1);
  const today = useTodayAttendance();
  const history = useMyAttendanceHistory({ page, page_size: 7 });
  const submitAttendance = useSubmitAttendance();

  const [photo, setPhoto] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const todayRecord = today.data;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!photo) return setFormError("Foto wajib diunggah sebelum absen.");
    setFormError(null);
    submitAttendance.mutate(
      { photo, notes },
      {
        onSuccess: () => {
          setPhoto(null);
          setNotes("");
        },
      },
    );
  }

  const status = todayRecord
    ? `Kamu sudah absen WFH hari ini pukul ${fmtTime(todayRecord.attendance_at)}.`
    : "Kamu belum absen hari ini.";

  const error =
    formError ??
    (submitAttendance.isError
      ? submitErrorMessage(submitAttendance.error)
      : null);

  const historyRows = history.data?.data ?? [];
  const historyMeta = history.data?.meta;

  return (
    <div className="min-h-screen bg-[#F6F7FB] font-['Plus_Jakarta_Sans',system-ui,sans-serif] text-[#14213D]">
      <header className="border-b border-[#DDE2EC] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-lg font-extrabold">Absensi WFH</span>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-[#5A6580] sm:inline">
              {user?.full_name}
            </span>
            <button
              onClick={logout}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#5A6580] hover:bg-[#F6F7FB] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl bg-[#14213D] p-6 text-white sm:p-8">
            <LiveClock />
            <p className="mt-6 text-sm text-white/80" role="status">
              {today.isLoading ? "Memuat status..." : status}
            </p>
            {todayRecord?.notes && (
              <p className="mt-2 text-sm text-white/70">
                Catatan: {todayRecord.notes}
              </p>
            )}
          </section>

          {!todayRecord && !today.isLoading && (
            <form
              onSubmit={submit}
              className="space-y-4 rounded-2xl border border-[#DDE2EC] bg-white p-5 sm:p-6"
            >
              <h2 className="text-lg font-bold">Foto bukti absen WFH</h2>

              <PhotoCapture
                file={photo}
                onChange={(f) => {
                  setPhoto(f);
                  setFormError(null);
                }}
                onError={setFormError}
                disabled={submitAttendance.isPending}
              />

              <label className="block text-sm font-semibold">
                Catatan (opsional)
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={submitAttendance.isPending}
                  placeholder="Sedang bekerja dari rumah hari ini."
                  className="mt-1 block w-full rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
                />
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
                >
                  {error}
                </p>
              )}
              {submitAttendance.isSuccess && !photo && (
                <p
                  role="status"
                  className="rounded-lg bg-[#E7F6EE] px-3 py-2 text-sm font-medium text-[#1B7A4B]"
                >
                  Absen tersimpan.
                </p>
              )}

              <button
                type="submit"
                disabled={submitAttendance.isPending}
                className="w-full rounded-xl bg-[#0E7C86] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0A5F67] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
              >
                {submitAttendance.isPending ? "Mengirim..." : "Kirim absen"}
              </button>
            </form>
          )}
        </div>

        <aside className="h-fit rounded-2xl border border-[#DDE2EC] bg-white p-5">
          <h2 className="text-lg font-bold">Riwayat absensi</h2>
          {history.isLoading && (
            <p className="mt-4 text-sm text-[#5A6580]">Memuat riwayat...</p>
          )}
          {history.isError && (
            <p className="mt-4 text-sm text-[#B42318]">Riwayat gagal dimuat.</p>
          )}
          {!history.isLoading && !history.isError && historyRows.length === 0 && (
            <p className="mt-4 text-sm text-[#5A6580]">
              Belum ada riwayat absen.
            </p>
          )}
          <ul className="mt-3 divide-y divide-[#DDE2EC]">
            {historyRows.map((r) => (
              <li key={r.id} className="space-y-1 py-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{fmtDay(r.work_date)}</span>
                  <span className="text-sm tabular-nums text-[#5A6580]">
                    {fmtTime(r.attendance_at)}
                  </span>
                </div>
                {r.notes && (
                  <p className="text-xs text-[#5A6580]">{r.notes}</p>
                )}
              </li>
            ))}
          </ul>

          {historyMeta && historyMeta.total_pages > 1 && (
            <div className="mt-3 flex items-center justify-between border-t border-[#DDE2EC] pt-3 text-xs text-[#5A6580]">
              <span>
                Hal. {historyMeta.page}/{historyMeta.total_pages}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={historyMeta.page <= 1 || history.isFetching}
                  className="rounded-md border border-[#DDE2EC] px-2.5 py-1 font-semibold text-[#14213D] hover:bg-[#F6F7FB] disabled:opacity-50"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPage((p) =>
                      Math.min(historyMeta.total_pages, p + 1),
                    )
                  }
                  disabled={
                    historyMeta.page >= historyMeta.total_pages ||
                    history.isFetching
                  }
                  className="rounded-md border border-[#DDE2EC] px-2.5 py-1 font-semibold text-[#14213D] hover:bg-[#F6F7FB] disabled:opacity-50"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
