import { useMemo, useState } from "react";
import AdminShell from "../components/AdminShell";
import EmployeeFormModal from "../components/EmployeeFormModal";
import {
  useEmployees,
  useSaveEmployee,
  type Employee,
} from "../hooks/useEmployees";
import { errorMessage } from "../lib/axios";

type Filter = "all" | "active" | "inactive";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "inactive", label: "Nonaktif" },
];

const field =
  "mt-1 block rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]";
const rowBtn =
  "rounded-lg px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

export default function EmployeesPage() {
  const { data, isLoading, isError, error } = useEmployees();
  const toggle = useSaveEmployee();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Employee | "new" | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? [])
      .filter((e) => filter === "all" || (filter === "active") === e.is_active)
      .filter(
        (e) =>
          !q ||
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q),
      )
      .sort((a, b) => a.name.localeCompare(b.name, "id"));
  }, [data, filter, query]);

  const activeCount = data?.filter((e) => e.is_active).length ?? 0;

  function setActive(e: Employee, is_active: boolean) {
    toggle.mutate(
      { id: e.id, is_active },
      { onSettled: () => setConfirmingId(null) },
    );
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
                : `${activeCount} karyawan aktif dari ${data?.length ?? 0} terdaftar`}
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
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nama atau email"
                className={`${field} w-full`}
              />
            </label>
            <label className="text-sm font-semibold">
              Status
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as Filter)}
                className={field}
              >
                {FILTERS.map((f) => (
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
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-[#5A6580]">
                <tr className="border-b border-[#DDE2EC]">
                  <th className="px-4 py-3 font-semibold">Karyawan</th>
                  <th className="px-4 py-3 font-semibold">Departemen</th>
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
                      {/* Later: wrap the name in <Link to={`/admin/employees/${e.id}`}> for the detail page */}
                      <span className="block font-semibold text-[#14213D]">
                        {e.name}
                        {e.role === "admin" && (
                          <span className="ml-2 rounded-md bg-[#E9F4F5] px-1.5 py-0.5 text-xs font-bold text-[#0A5F67]">
                            Admin
                          </span>
                        )}
                      </span>
                      <span>{e.email}</span>
                    </td>
                    <td className="px-4 py-3">{e.department ?? "-"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-md px-2 py-1 text-xs font-bold ${
                          e.is_active
                            ? "bg-[#E7F6EE] text-[#1B7A4B]"
                            : "bg-[#EEF0F5] text-[#5A6580]"
                        }`}
                      >
                        {e.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1">
                        {confirmingId === e.id ? (
                          <>
                            <button
                              onClick={() => setActive(e, false)}
                              disabled={toggle.isPending}
                              className={`${rowBtn} bg-[#B42318] text-white hover:bg-[#8F1B12]`}
                            >
                              Ya, nonaktifkan
                            </button>
                            <button
                              onClick={() => setConfirmingId(null)}
                              className={`${rowBtn} text-[#5A6580] hover:bg-[#F6F7FB]`}
                            >
                              Batal
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditing(e)}
                              className={`${rowBtn} text-[#0A5F67] hover:bg-[#E9F4F5]`}
                            >
                              Ubah
                            </button>
                            {e.is_active ? (
                              <button
                                onClick={() => setConfirmingId(e.id)}
                                className={`${rowBtn} text-[#B42318] hover:bg-[#FDECEC]`}
                              >
                                Nonaktifkan
                              </button>
                            ) : (
                              <button
                                onClick={() => setActive(e, true)}
                                disabled={toggle.isPending}
                                className={`${rowBtn} text-[#1B7A4B] hover:bg-[#E7F6EE]`}
                              >
                                Aktifkan
                              </button>
                            )}
                          </>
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
                {data?.length
                  ? "Tidak ada karyawan yang cocok dengan pencarian ini."
                  : "Belum ada karyawan. Tambahkan karyawan pertama."}
              </p>
            )}
          </div>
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
