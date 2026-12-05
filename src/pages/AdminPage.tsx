import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AdminShell from "../components/AdminShell";
import PhotoModal from "../components/PhotoModal";
import {
  useAdminAttendance,
  type AdminAttendanceParams,
} from "../hooks/useAdminAttendance";
import { todayJakartaDate } from "../hooks/useAttendance";
import { useDepartments } from "../hooks/useDepartments";
import { errorMessage } from "../lib/axios";

const PAGE_SIZES = [10, 20, 50, 100];

const field =
  "mt-1 block rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

const fmtTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--:--";

const fmtDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function AdminPage() {
  const today = todayJakartaDate();
  const [searchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") ?? "",
  );
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [departmentId, setDepartmentId] = useState(
    searchParams.get("department_id") ?? "",
  );
  const [fromDate, setFromDate] = useState(
    searchParams.get("from_date") ?? today,
  );
  const [toDate, setToDate] = useState(searchParams.get("to_date") ?? today);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [viewing, setViewing] = useState<{ url: string; title: string } | null>(
    null,
  );

  const departments = useDepartments();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const params: AdminAttendanceParams = {
    page,
    page_size: pageSize,
    ...(search ? { search } : {}),
    ...(departmentId ? { department_id: Number(departmentId) } : {}),
    ...(fromDate ? { from_date: fromDate } : {}),
    ...(toDate ? { to_date: toDate } : {}),
  };

  const { data, isLoading, isFetching, isError, error } =
    useAdminAttendance(params);

  const rows = data?.data ?? [];
  const meta = data?.meta;

  return (
    <AdminShell>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div>
          <h1 className="text-2xl font-extrabold">Monitoring absensi</h1>
          <p className="text-sm text-[#5A6580]">
            {isLoading
              ? "Memuat..."
              : `${meta?.total ?? 0} catatan absensi ditemukan`}
          </p>
        </div>

        <section className="rounded-2xl border border-[#DDE2EC] bg-white">
          <div className="flex flex-wrap items-end gap-3 border-b border-[#DDE2EC] p-4">
            <label className="min-w-[12rem] flex-1 text-sm font-semibold">
              Cari karyawan
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Nomor, nama, atau email"
                className={`${field} w-full`}
              />
            </label>
            <label className="min-w-[12rem] text-sm font-semibold">
              Departemen
              <select
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setPage(1);
                }}
                disabled={departments.isLoading}
                className={`${field} w-full`}
              >
                <option value="">Semua departemen</option>
                {departments.data?.data.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
              {departments.isError && (
                <span className="mt-1 block text-xs font-normal text-[#B42318]">
                  Gagal memuat departemen.
                </span>
              )}
            </label>
            <label className="text-sm font-semibold">
              Dari tanggal
              <input
                type="date"
                value={fromDate}
                max={today}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
                className={field}
              />
            </label>
            <label className="text-sm font-semibold">
              Sampai tanggal
              <input
                type="date"
                value={toDate}
                max={today}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
                className={field}
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-[#5A6580]">
                <tr className="border-b border-[#DDE2EC]">
                  <th className="px-4 py-3 font-semibold">Karyawan</th>
                  <th className="px-4 py-3 font-semibold">Tanggal</th>
                  <th className="px-4 py-3 font-semibold">Waktu absen</th>
                  <th className="px-4 py-3 font-semibold">Catatan</th>
                  <th className="px-4 py-3 font-semibold">Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE2EC]">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <span className="block font-semibold">
                        {r.employee.full_name}
                        <span className="ml-2 text-xs font-normal text-[#5A6580]">
                          {r.employee.employee_number}
                        </span>
                      </span>
                      {r.employee.department && (
                        <span className="text-[#5A6580]">
                          {r.employee.department.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {fmtDate(r.work_date)}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {fmtTime(r.attendance_at)}
                    </td>
                    <td className="max-w-[16rem] px-4 py-3 text-[#5A6580]">
                      {r.notes || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() =>
                          setViewing({
                            url: r.photo_url,
                            title: `${r.employee.full_name}, ${fmtDate(r.work_date)} ${fmtTime(r.attendance_at)}`,
                          })
                        }
                        className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#0A5F67] hover:bg-[#E9F4F5] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
                      >
                        Lihat bukti
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {isLoading && (
              <p className="p-6 text-sm text-[#5A6580]">
                Memuat data absensi...
              </p>
            )}
            {isError && (
              <p
                role="alert"
                className="p-6 text-sm font-medium text-[#B42318]"
              >
                {errorMessage(error)}
              </p>
            )}
            {!isLoading && !isError && rows.length === 0 && (
              <p className="p-6 text-sm text-[#5A6580]">
                Tidak ada catatan absensi yang cocok dengan filter ini.
              </p>
            )}
          </div>

          {meta && meta.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDE2EC] px-4 py-3 text-sm text-[#5A6580]">
              <div className="flex items-center gap-2">
                <span>
                  Halaman {meta.page} dari {meta.total_pages} ({meta.total}{" "}
                  total)
                </span>
                {isFetching && !isLoading && (
                  <span className="text-xs">Memperbarui...</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5">
                  <span>Per halaman</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="rounded-lg border border-[#B8C1D4] px-2 py-1 text-sm text-[#14213D]"
                  >
                    {PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={meta.page <= 1 || isFetching}
                  className="rounded-lg border border-[#DDE2EC] px-3 py-1 font-semibold text-[#14213D] hover:bg-[#F6F7FB] disabled:opacity-50"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPage((p) => Math.min(meta.total_pages, p + 1))
                  }
                  disabled={meta.page >= meta.total_pages || isFetching}
                  className="rounded-lg border border-[#DDE2EC] px-3 py-1 font-semibold text-[#14213D] hover:bg-[#F6F7FB] disabled:opacity-50"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {viewing && (
        <PhotoModal
          url={viewing.url}
          title={viewing.title}
          onClose={() => setViewing(null)}
        />
      )}
    </AdminShell>
  );
}
