import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  useEmployee,
  useSaveEmployee,
  type Employee,
} from "../hooks/useEmployees";
import { useDepartments } from "../hooks/useDepartments";
import { useRoles } from "../hooks/useRoles";
import { errorMessage } from "../lib/axios";
import { editEmployeeSchema, type EditFormValues } from "../schemas/employee";
import {
  EmployeeFormActions,
  fieldErrorCls,
  inputCls,
} from "./employeeFormShared";

export default function EditEmployeeForm({
  employeeId,
  onClose,
  onPendingChange,
}: {
  employeeId: string;
  onClose: () => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const employee = useEmployee(employeeId);

  if (employee.isLoading) {
    return <p className="text-sm text-[#5A6580]">Memuat data karyawan...</p>;
  }

  if (employee.isError || !employee.data) {
    return (
      <div className="space-y-4">
        <p
          role="alert"
          className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
        >
          {employee.isError
            ? errorMessage(employee.error)
            : "Data karyawan tidak ditemukan."}
        </p>
        <EmployeeFormActions isPending={false} onClose={onClose} />
      </div>
    );
  }

  return (
    <EditEmployeeFormContent
      employee={employee.data}
      onClose={onClose}
      onPendingChange={onPendingChange}
    />
  );
}

function EditEmployeeFormContent({
  employee,
  onClose,
  onPendingChange,
}: {
  employee: Employee;
  onClose: () => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const save = useSaveEmployee();
  const departments = useDepartments();
  const roles = useRoles();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditFormValues>({
    resolver: zodResolver(editEmployeeSchema),
    defaultValues: {
      employee_number: employee.employee_number,
      full_name: employee.full_name,
      email: employee.email,
      phone: employee.phone,
      department_id: employee.department ? String(employee.department.id) : "",
      role_id: String(employee.role.id),
      hire_date: employee.hire_date,
      employment_status:
        employee.employment_status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    },
  });

  useEffect(() => {
    onPendingChange(save.isPending);
  }, [save.isPending, onPendingChange]);

  const onSubmit = handleSubmit(({ department_id, role_id, ...rest }) => {
    save.mutate(
      {
        id: employee.id,
        ...rest,
        department_id: Number(department_id),
        ...(role_id ? { role_id: Number(role_id) } : {}),
      },
      { onSuccess: onClose },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Nomor karyawan
          <input
            className={inputCls}
            autoFocus
            aria-invalid={!!errors.employee_number}
            {...register("employee_number")}
          />
          {errors.employee_number && (
            <span className={fieldErrorCls}>
              {errors.employee_number.message}
            </span>
          )}
        </label>

        <label className="block text-sm font-semibold">
          Tanggal masuk
          <input
            className={inputCls}
            type="date"
            aria-invalid={!!errors.hire_date}
            {...register("hire_date")}
          />
          {errors.hire_date && (
            <span className={fieldErrorCls}>{errors.hire_date.message}</span>
          )}
        </label>
      </div>

      <label className="block text-sm font-semibold">
        Nama lengkap
        <input
          className={inputCls}
          aria-invalid={!!errors.full_name}
          {...register("full_name")}
        />
        {errors.full_name && (
          <span className={fieldErrorCls}>{errors.full_name.message}</span>
        )}
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Email
          <input
            className={inputCls}
            type="email"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          {errors.email && (
            <span className={fieldErrorCls}>{errors.email.message}</span>
          )}
        </label>

        <label className="block text-sm font-semibold">
          Nomor telepon
          <input
            className={inputCls}
            type="tel"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
          {errors.phone && (
            <span className={fieldErrorCls}>{errors.phone.message}</span>
          )}
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="block text-sm font-semibold">
          Departemen
          <select
            className={inputCls}
            disabled={departments.isLoading}
            aria-invalid={!!errors.department_id}
            {...register("department_id")}
          >
            <option value="">Pilih departemen</option>
            {departments.data?.data.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
          {errors.department_id ? (
            <span className={fieldErrorCls}>
              {errors.department_id.message}
            </span>
          ) : departments.isError ? (
            <span className="mt-1 block text-xs font-normal text-[#B42318]">
              Gagal memuat departemen.
            </span>
          ) : null}
        </label>

        <label className="block text-sm font-semibold">
          Peran
          <select
            className={inputCls}
            disabled={roles.isLoading}
            aria-invalid={!!errors.role_id}
            {...register("role_id")}
          >
            {roles.data?.data.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
          {errors.role_id ? (
            <span className={fieldErrorCls}>{errors.role_id.message}</span>
          ) : roles.isError ? (
            <span className="mt-1 block text-xs font-normal text-[#B42318]">
              Gagal memuat peran.
            </span>
          ) : null}
        </label>

        <label className="block text-sm font-semibold">
          Status kerja
          <select
            className={inputCls}
            aria-invalid={!!errors.employment_status}
            {...register("employment_status")}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
          {errors.employment_status && (
            <span className={fieldErrorCls}>
              {errors.employment_status.message}
            </span>
          )}
        </label>
      </div>

      {save.isError && (
        <p
          role="alert"
          className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
        >
          {errorMessage(save.error)}
        </p>
      )}

      <EmployeeFormActions isPending={save.isPending} onClose={onClose} />
    </form>
  );
}
