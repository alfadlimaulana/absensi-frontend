import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "../components/AdminShell";
import EmployeeFormModal from "../components/EmployeeFormModal";
import {
  useEmployees,
  useSetEmployeeActive,
  type Employee,
  type EmployeeListParams,
} from "../hooks/useEmployees";
import { useDepartments } from "../hooks/useDepartments";
import { errorMessage } from "../lib/axios";

type ActiveFilter = "all" | "active" | "inactive";

const ACTIVE_FILTERS: { key: ActiveFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "inactive", label: "Nonaktif" },
];

const EMPLOYMENT_STATUSES = [
  { key: "", label: "Semua" },
  { key: "ACTIVE", label: "ACTIVE" },
  { key: "INACTIVE", label: "INACTIVE" },
];

const PAGE_SIZES = [10, 20, 50, 100];

const field =
  "mt-1 block rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]";
const rowBtn =
  "rounded-lg px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [employmentStatus, setEmploymentStatus] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [editing, setEditing] = useState<Employee | "new" | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    right: number;
  } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const departments = useDepartments();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!menuOpenId) return;

    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpenId(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpenId(null);
    }

    function closeMenu() {
      setMenuOpenId(null);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", closeMenu, true);
    window.addEventListener("resize", closeMenu);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("resize", closeMenu);
    };
  }, [menuOpenId]);

  const params: EmployeeListParams = {
    page,
    page_size: pageSize,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(departmentId ? { department_id: Number(departmentId) } : {}),
    ...(employmentStatus ? { employment_status: employmentStatus } : {}),
    ...(activeFilter !== "all"
      ? { is_active: activeFilter === "active" }
      : {}),
  };

  const { data, isLoading, isFetching, isError, error } = useEmployees(params);
  const toggle = useSetEmployeeActive();

  const rows = data?.data ?? [];
  const meta = data?.meta;

  function setActive(e: Employee, is_active: boolean) {
    toggle.mutate({ id: e.id, is_active });
  }

  function seeAttendances(e: Employee) {
    const params = new URLSearchParams({ search: e.employee_number });
    navigate(`/admin?${params.toString()}`);
  }

  return (
    <AdminShell>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Karyawan</h1>
            <p className="text-sm text-[#5A6580]">
              {isLoading
                ? "Memuat..."
                : `${meta?.total ?? 0} karyawan ditemukan`}
            </p>
          </div>
          <button
            onClick={() => setEditing("new")}
            className="rounded-lg bg-[#0E7C86] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0A5F67] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
          >
            Tambah karyawan
          </button>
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
              Status kerja
              <select
                value={employmentStatus}
                onChange={(e) => {
                  setEmploymentStatus(e.target.value);
                  setPage(1);
                }}
                className={field}
              >
                {EMPLOYMENT_STATUSES.map((s) => (
                  <option key={s.key || "all"} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Status akun
              <select
                value={activeFilter}
                onChange={(e) => {
                  setActiveFilter(e.target.value as ActiveFilter);
                  setPage(1);
                }}
                className={field}
              >
                {ACTIVE_FILTERS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {toggle.isError && (
            <p
              role="alert"
              className="border-b border-[#DDE2EC] bg-[#FDECEC] px-4 py-2 text-sm font-medium text-[#B42318]"
            >
              {errorMessage(toggle.error)}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-[#5A6580]">
                <tr className="border-b border-[#DDE2EC]">
                  <th className="px-4 py-3 font-semibold">Karyawan</th>
                  <th className="px-4 py-3 font-semibold">Departemen</th>
                  <th className="px-4 py-3 font-semibold">Tanggal masuk</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE2EC]">
                {rows.map((e) => (
                  <tr
                    key={e.id}
                    className={e.is_active ? "" : "bg-[#FAFBFD] text-[#5A6580]"}
                  >
                    <td className="px-4 py-3">
                      <span className="block font-semibold text-[#14213D]">
                        {e.full_name}
                        <span className="ml-2 text-xs font-normal text-[#5A6580]">
                          {e.employee_number}
                        </span>
                        {e.role.name === "HRD_ADMIN" && (
                          <span className="ml-2 rounded-md bg-[#E9F4F5] px-1.5 py-0.5 text-xs font-bold text-[#0A5F67]">
                            HRD Admin
                          </span>
                        )}
                      </span>
                      <span className="block">{e.email}</span>
                      <span className="text-xs text-[#5A6580]">{e.phone}</span>
                    </td>
                    <td className="px-4 py-3">{e.department?.name ?? "-"}</td>
                    <td className="px-4 py-3">{e.hire_date}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-1 text-xs font-bold ${
                            e.is_active
                              ? "bg-[#E7F6EE] text-[#1B7A4B]"
                              : "bg-[#EEF0F5] text-[#5A6580]"
                          }`}
                        >
                          {e.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                        <span className="rounded-md bg-[#F6F7FB] px-2 py-1 text-xs font-semibold text-[#5A6580]">
                          {e.employment_status}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div
                        ref={menuOpenId === e.id ? menuRef : undefined}
                        className="inline-block text-left"
                      >
                        <button
                          type="button"
                          aria-haspopup="menu"
                          aria-expanded={menuOpenId === e.id}
                          onClick={(event) => {
                            if (menuOpenId === e.id) {
                              setMenuOpenId(null);
                              return;
                            }
                            const rect =
                              event.currentTarget.getBoundingClientRect();
                            setMenuPosition({
                              top: rect.bottom + 4,
                              right: window.innerWidth - rect.right,
                            });
                            setMenuOpenId(e.id);
                          }}
                          className={`${rowBtn} text-[#0A5F67] hover:bg-[#E9F4F5]`}
                        >
                          Aksi
                        </button>
                        {menuOpenId === e.id && menuPosition && (
                          <div
                            role="menu"
                            style={{
                              top: menuPosition.top,
                              right: menuPosition.right,
                            }}
                            className="fixed z-50 w-44 overflow-hidden rounded-lg border border-[#DDE2EC] bg-white py-1 text-left shadow-lg"
                          >
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setEditing(e);
                                setMenuOpenId(null);
                              }}
                              className="block w-full px-3 py-2 text-sm font-semibold text-[#14213D] hover:bg-[#F6F7FB]"
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              disabled={toggle.isPending}
                              onClick={() => {
                                setActive(e, !e.is_active);
                                setMenuOpenId(null);
                              }}
                              className={`block w-full px-3 py-2 text-sm font-semibold hover:bg-[#F6F7FB] disabled:cursor-not-allowed disabled:opacity-50 ${
                                e.is_active ? "text-[#B42318]" : "text-[#1B7A4B]"
                              }`}
                            >
                              {e.is_active ? "Nonaktifkan" : "Aktifkan"}
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                seeAttendances(e);
                                setMenuOpenId(null);
                              }}
                              className="block w-full px-3 py-2 text-sm font-semibold text-[#0A5F67] hover:bg-[#F6F7FB]"
                            >
                              Lihat absensi
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {isLoading && (
              <p className="p-6 text-sm text-[#5A6580]">
                Memuat daftar karyawan...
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
                {debouncedSearch ||
                departmentId ||
                employmentStatus ||
                activeFilter !== "all"
                  ? "Tidak ada karyawan yang cocok dengan filter ini."
                  : "Belum ada karyawan. Tambahkan karyawan pertama."}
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

      {editing && (
        <EmployeeFormModal
          key={editing === "new" ? "new" : editing.id}
          employee={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </AdminShell>
  );
}
