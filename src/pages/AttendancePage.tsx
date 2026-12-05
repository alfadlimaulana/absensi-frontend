import { useAuth } from "../lib/auth";
import { useState } from "react";
import LiveClock from "../components/LiveClock";
import PhotoCapture from "../components/PhotoCapture";
import {
  useAttendanceAction,
  useHistory,
  useToday,
} from "../hooks/useAttendance";
import { errorMessage } from "../lib/axios";

const fmtTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--:--";

const fmtDay = (date: string) =>
  new Date(date).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

export default function AttendancePage() {
  const { user, logout } = useAuth();
  const today = useToday();
  const history = useHistory();
  const [photo, setPhoto] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const checkedIn = !!today.data?.check_in_at;
  const checkedOut = !!today.data?.check_out_at;
  const kind = checkedIn ? "check-out" : "check-in";
  const action = useAttendanceAction(kind);

  function submit() {
    if (!photo) return setFormError("Foto wajib diunggah sebelum absen.");
    setFormError(null);
    action.mutate(photo, { onSuccess: () => setPhoto(null) });
  }

  const status = checkedOut
    ? `Absen hari ini selesai. Pulang pukul ${fmtTime(today.data!.check_out_at)}.`
    : checkedIn
      ? `Kamu masuk pukul ${fmtTime(today.data!.check_in_at)} dan sedang bekerja.`
      : "Kamu belum absen hari ini.";

  const error =
    formError ?? (action.isError ? errorMessage(action.error) : null);

  return (
    <div className="min-h-screen bg-[#F6F7FB] font-['Plus_Jakarta_Sans',system-ui,sans-serif] text-[#14213D]">
      <header className="border-b border-[#DDE2EC] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-lg font-extrabold">Absensi WFH</span>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-[#5A6580] sm:inline">
              {user?.name}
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
          {/* The one bold moment: the live clock */}
          <section className="rounded-2xl bg-[#14213D] p-6 text-white sm:p-8">
            <LiveClock />
            <p className="mt-6 text-sm text-white/80" role="status">
              {today.isLoading ? "Memuat status..." : status}
            </p>
          </section>

          {!checkedOut && !today.isLoading && (
            <section className="space-y-4 rounded-2xl border border-[#DDE2EC] bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold">
                {kind === "check-in" ? "Foto bukti masuk" : "Foto bukti pulang"}
              </h2>

              <PhotoCapture
                file={photo}
                onChange={(f) => {
                  setPhoto(f);
                  setFormError(null);
                }}
                onError={setFormError}
                disabled={action.isPending}
              />

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
                >
                  {error}
                </p>
              )}
              {action.isSuccess && !photo && (
                <p
                  role="status"
                  className="rounded-lg bg-[#E7F6EE] px-3 py-2 text-sm font-medium text-[#1B7A4B]"
                >
                  Absen tersimpan.
                </p>
              )}

              <button
                onClick={submit}
                disabled={action.isPending}
                className="w-full rounded-xl bg-[#0E7C86] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0A5F67] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
              >
                {action.isPending
                  ? "Menyimpan..."
                  : kind === "check-in"
                    ? "Absen masuk"
                    : "Absen pulang"}
              </button>
            </section>
          )}
        </div>

        <aside className="h-fit rounded-2xl border border-[#DDE2EC] bg-white p-5">
          <h2 className="text-lg font-bold">7 hari terakhir</h2>
          {history.isLoading && (
            <p className="mt-4 text-sm text-[#5A6580]">Memuat riwayat...</p>
          )}
          {history.isError && (
            <p className="mt-4 text-sm text-[#B42318]">Riwayat gagal dimuat.</p>
          )}
          {history.data?.length === 0 && (
            <p className="mt-4 text-sm text-[#5A6580]">
              Belum ada riwayat absen.
            </p>
          )}
          <ul className="mt-3 divide-y divide-[#DDE2EC]">
            {history.data?.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-3">
                <span className="font-semibold">{fmtDay(r.date)}</span>
                <span className="text-sm tabular-nums text-[#5A6580]">
                  {fmtTime(r.check_in_at)} - {fmtTime(r.check_out_at)}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </main>
    </div>
  );
}
