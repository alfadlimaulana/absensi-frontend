import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  useCreateEmployee,
  type CreateEmployeePayload,
} from "../hooks/useEmployees";
import { errorMessage } from "../lib/axios";
import {
  createEmployeeSchema,
  type CreateFormValues,
} from "../schemas/employee";
import {
  EmployeeFormActions,
  fieldErrorCls,
  inputCls,
} from "./employeeFormShared";

function createErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const serverMessage = err.response?.data?.message;
    if (typeof serverMessage === "string" && serverMessage.trim()) {
      return serverMessage;
    }
    switch (err.response?.status) {
      case 400:
        return "Format data tidak valid. Periksa kembali isian Anda.";
      case 409:
        return "Nomor karyawan atau email sudah terdaftar.";
      case 422:
        return "Departemen atau peran yang dipilih tidak ditemukan.";
    }
  }
  return errorMessage(err);
}

export default function CreateEmployeeForm({
  onClose,
  onPendingChange,
}: {
  onClose: () => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const create = useCreateEmployee();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateFormValues>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: {
      employee_number: "",
      full_name: "",
      email: "",
      phone: "",
      department_id: "",
      role_id: "",
      hire_date: "",
      employment_status: "ACTIVE",
      initial_password: "",
    },
  });

  useEffect(() => {
    onPendingChange(create.isPending);
  }, [create.isPending, onPendingChange]);

  const onSubmit = handleSubmit(({ department_id, role_id, ...rest }) => {
    const payload: CreateEmployeePayload = {
      ...rest,
      department_id: Number(department_id),
      ...(role_id ? { role_id: Number(role_id) } : {}),
    };
    create.mutate(payload, { onSuccess: onClose });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Nomor karyawan
          <input
            className={inputCls}
            placeholder="EMP003"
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
          placeholder="Bima Pratama"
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
            placeholder="bima@example.com"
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
            placeholder="081234567891"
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
          ID Departemen
          <input
            className={inputCls}
            type="number"
            min={1}
            step={1}
            placeholder="2"
            aria-invalid={!!errors.department_id}
            {...register("department_id")}
          />
          {errors.department_id && (
            <span className={fieldErrorCls}>
              {errors.department_id.message}
            </span>
          )}
        </label>

        <label className="block text-sm font-semibold">
          ID Peran
          <input
            className={inputCls}
            type="number"
            min={1}
            step={1}
            placeholder="Opsional"
            aria-invalid={!!errors.role_id}
            {...register("role_id")}
          />
          {errors.role_id ? (
            <span className={fieldErrorCls}>{errors.role_id.message}</span>
          ) : (
            <span className="mt-1 block text-xs font-normal text-[#5A6580]">
              Kosongkan untuk default EMPLOYEE.
            </span>
          )}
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

      <label className="block text-sm font-semibold">
        Kata sandi awal
        <input
          className={inputCls}
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.initial_password}
          {...register("initial_password")}
        />
        {errors.initial_password ? (
          <span className={fieldErrorCls}>
            {errors.initial_password.message}
          </span>
        ) : (
          <span className="mt-1 block text-sm font-normal text-[#5A6580]">
            Minimal 8 karakter.
          </span>
        )}
      </label>

      {create.isError && (
        <p
          role="alert"
          className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
        >
          {createErrorMessage(create.error)}
        </p>
      )}

      <EmployeeFormActions isPending={create.isPending} onClose={onClose} />
    </form>
  );
}

