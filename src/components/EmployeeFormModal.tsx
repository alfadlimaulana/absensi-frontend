import { useEffect, useState } from "react";
import { type Employee } from "../hooks/useEmployees";
import CreateEmployeeForm from "./CreateEmployeeForm";
import EditEmployeeForm from "./EditEmployeeForm";

type Props = { employee: Employee | null; onClose: () => void }; // null = create

export default function EmployeeFormModal({ employee, onClose }: Props) {
  const [isPending, setIsPending] = useState(false);
  const isEdit = !!employee;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && !isPending && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isPending]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-form-title"
      onClick={() => !isPending && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/80 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 text-[#14213D]"
      >
        <h2 id="employee-form-title" className="text-lg font-bold">
          {isEdit ? "Ubah karyawan" : "Tambah karyawan"}
        </h2>

        {isEdit ? (
          <EditEmployeeForm
            employeeId={employee.id}
            onClose={onClose}
            onPendingChange={setIsPending}
          />
        ) : (
          <CreateEmployeeForm
            onClose={onClose}
            onPendingChange={setIsPending}
          />
        )}
      </div>
    </div>
  );
}
