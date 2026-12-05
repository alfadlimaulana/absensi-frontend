import { z } from "zod";

const baseEmployeeSchema = z.object({
  employee_number: z.string().trim().min(1, "Nomor karyawan wajib diisi."),
  full_name: z.string().trim().min(1, "Nama lengkap wajib diisi."),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Format email tidak valid."),
  phone: z
    .string()
    .trim()
    .min(1, "Nomor telepon wajib diisi.")
    .regex(/^[0-9+\-\s()]{6,20}$/, "Format nomor telepon tidak valid."),
  department_id: z
    .string()
    .trim()
    .min(1, "ID departemen wajib diisi.")
    .regex(/^[1-9]\d*$/, "ID departemen harus bilangan bulat positif."),
  role_id: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^[1-9]\d*$/.test(v),
      "ID peran harus bilangan bulat positif.",
    ),
  hire_date: z
    .string()
    .min(1, "Tanggal masuk wajib diisi.")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD."),
  employment_status: z.enum(["ACTIVE", "INACTIVE"], {
    message: "Status kerja wajib dipilih.",
  }),
});

export const createEmployeeSchema = baseEmployeeSchema.extend({
  initial_password: z
    .string()
    .min(1, "Kata sandi awal wajib diisi.")
    .min(8, "Kata sandi minimal 8 karakter."),
});

export type CreateFormValues = z.infer<typeof createEmployeeSchema>;

export const editEmployeeSchema = baseEmployeeSchema;

export type EditFormValues = z.infer<typeof editEmployeeSchema>;
