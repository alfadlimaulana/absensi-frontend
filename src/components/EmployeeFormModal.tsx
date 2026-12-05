import { useEffect, useState } from "react";
import { useSaveEmployee, type Employee } from "../hooks/useEmployees";
import { errorMessage } from "../lib/axios";

type Props = { employee: Employee | null; onClose: () => void }; // null = create

const input =
  "mt-1 block w-full rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

export default function EmployeeFormModal({ employee, onClose }: Props) {
  const save = useSaveEmployee();
  const [name, setName] = useState(employee?.name ?? "");
  const [email, setEmail] = useState(employee?.email ?? "");
  const [department, setDepartment] = useState(employee?.department ?? "");
  const [password, setPassword] = useState("");
  const isEdit = !!employee;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && !save.isPending && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, save.isPending]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate(
      {
        id: employee?.id,
        name: name.trim(),
        email: email.trim(),
        department: department.trim() || null,
        ...(password ? { password } : {}),
      },
      { onSuccess: onClose },
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-form-title"
      onClick={() => !save.isPending && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/80 p-4"
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 text-[#14213D]"
      >
        <h2 id="employee-form-title" className="text-lg font-bold">
          {isEdit ? "Ubah karyawan" : "Tambah karyawan"}
        </h2>

        <label className="block text-sm font-semibold">
          Nama lengkap
          <input
            className={input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
        </label>
        <label className="block text-sm font-semibold">
          Email
          <input
            className={input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Departemen
          <input
            className={input}
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Opsional"
          />
        </label>
        <label className="block text-sm font-semibold">
          {isEdit ? "Kata sandi baru" : "Kata sandi"}
          <input
            className={input}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!isEdit}
            minLength={8}
            autoComplete="new-password"
          />
          <span className="mt-1 block text-sm font-normal text-[#5A6580]">
            {isEdit ? "Kosongkan jika tidak ingin mengubah. " : ""}Minimal 8
            karakter.
          </span>
        </label>

        {save.isError && (
          <p
            role="alert"
            className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
          >
            {errorMessage(save.error)}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={save.isPending}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-[#5A6580] hover:bg-[#F6F7FB] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={save.isPending}
            className="rounded-lg bg-[#0E7C86] px-4 py-2 text-sm font-bold text-white hover:bg-[#0A5F67] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
          >
            {save.isPending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
