import { useEffect, useState } from "react";
import AdminShell from "../components/AdminShell";
import {
  useCreateDepartment,
  useDeleteDepartment,
  useDepartmentList,
  useSaveDepartment,
  type DepartmentListParams,
  type DepartmentTableItem,
} from "../hooks/useDepartments";
import { errorMessage } from "../lib/axios";

const PAGE_SIZES = [10, 20, 50, 100];

const field =
  "mt-1 block rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

const rowBtn =
  "rounded-lg px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function DepartmentsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [editing, setEditing] = useState<DepartmentTableItem | "new" | null>(
    null,
  );
  const [deleting, setDeleting] = useState<DepartmentTableItem | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const params: DepartmentListParams = {
    page,
    page_size: pageSize,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  };

  const { data, isLoading, isFetching, isError, error } =
    useDepartmentList(params);

  const rows = data?.data ?? [];
  const meta = data?.meta;

  return (
    <AdminShell>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Departemen</h1>
            <p className="text-sm text-[#5A6580]">
              {isLoading
                ? "Memuat..."
                : `${meta?.total ?? 0} departemen ditemukan`}
            </p>
          </div>
          <button
            onClick={() => setEditing("new")}
            className="rounded-lg bg-[#0E7C86] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0A5F67] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
          >
            Tambah departemen
          </button>
        </div>

        <section className="rounded-2xl border border-[#DDE2EC] bg-white">
          <div className="flex flex-wrap items-end gap-3 border-b border-[#DDE2EC] p-4">
            <label className="min-w-[12rem] flex-1 text-sm font-semibold">
              Cari departemen
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Nama atau deskripsi"
                className={`${field} w-full`}
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-[#5A6580]">
                <tr className="border-b border-[#DDE2EC]">
                  <th className="px-4 py-3 font-semibold">Departemen</th>
                  <th className="px-4 py-3 font-semibold">Karyawan</th>
                  <th className="px-4 py-3 font-semibold">Dibuat</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE2EC]">
                {rows.map((department) => (
                  <tr key={department.id}>
                    <td className="px-4 py-3">
                      <span className="block font-semibold text-[#14213D]">
                        {department.name}
                      </span>
                      <span className="block text-[#5A6580]">
                        {department.description || "-"}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {department.employee_count}
                    </td>
                    <td className="px-4 py-3">{fmtDate(department.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => setEditing(department)}
                          className={`${rowBtn} text-[#0A5F67] hover:bg-[#E9F4F5]`}
                        >
                          Ubah
                        </button>
                        <button
                          onClick={() => setDeleting(department)}
                          className={`${rowBtn} text-[#B42318] hover:bg-[#FDECEC]`}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {isLoading && (
              <p className="p-6 text-sm text-[#5A6580]">
                Memuat daftar departemen...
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
                {debouncedSearch
                  ? "Tidak ada departemen yang cocok dengan pencarian ini."
                  : "Belum ada departemen. Tambahkan departemen pertama."}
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
        <DepartmentFormModal
          key={editing === "new" ? "new" : editing.id}
          department={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <DeleteDepartmentDialog
          department={deleting}
          onClose={() => setDeleting(null)}
        />
      )}
    </AdminShell>
  );
}

function DepartmentFormModal({
  department,
  onClose,
}: {
  department: DepartmentTableItem | null;
  onClose: () => void;
}) {
  const create = useCreateDepartment();
  const save = useSaveDepartment();
  const isPending = create.isPending || save.isPending;
  const [name, setName] = useState(department?.name ?? "");
  const [description, setDescription] = useState(department?.description ?? "");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && !isPending && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isPending]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Nama departemen wajib diisi.");
      return;
    }
    setFormError(null);
    const payload = {
      name: trimmedName,
      description: description.trim(),
    };
    const onError = (err: unknown) => setFormError(errorMessage(err));
    if (department) {
      save.mutate(
        { id: department.id, ...payload },
        { onSuccess: onClose, onError },
      );
    } else {
      create.mutate(payload, { onSuccess: onClose, onError });
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="department-form-title"
      onClick={() => !isPending && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/80 p-4"
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 text-[#14213D]"
      >
        <h2 id="department-form-title" className="text-lg font-bold">
          {department ? "Ubah departemen" : "Tambah departemen"}
        </h2>

        <label className="block text-sm font-semibold">
          Nama
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            maxLength={100}
            className={`${field} w-full`}
          />
        </label>

        <label className="block text-sm font-semibold">
          Deskripsi (opsional)
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={`${field} w-full`}
          />
        </label>

        {formError && (
          <p
            role="alert"
            className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
          >
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-[#5A6580] hover:bg-[#F6F7FB] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-[#0E7C86] px-4 py-2 text-sm font-bold text-white hover:bg-[#0A5F67] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
          >
            {isPending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}

function DeleteDepartmentDialog({
  department,
  onClose,
}: {
  department: DepartmentTableItem;
  onClose: () => void;
}) {
  const remove = useDeleteDepartment();
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && !remove.isPending && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, remove.isPending]);

  function confirm() {
    setFormError(null);
    remove.mutate(department.id, {
      onSuccess: onClose,
      onError: (err) => setFormError(errorMessage(err)),
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-department-title"
      onClick={() => !remove.isPending && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/80 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 text-[#14213D]"
      >
        <h2 id="delete-department-title" className="text-lg font-bold">
          Hapus departemen?
        </h2>
        <p className="text-sm text-[#5A6580]">
          Departemen <strong>{department.name}</strong> akan dihapus permanen.
          Departemen yang masih memiliki karyawan tidak dapat dihapus.
        </p>

        {formError && (
          <p
            role="alert"
            className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
          >
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={remove.isPending}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-[#5A6580] hover:bg-[#F6F7FB] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={remove.isPending}
            className="rounded-lg bg-[#B42318] px-4 py-2 text-sm font-bold text-white hover:bg-[#8F1B12] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42318]"
          >
            {remove.isPending ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
