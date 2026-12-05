import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import LiveClock from "../components/LiveClock";
import { useAuth } from "../lib/auth";
import { errorMessage } from "../lib/axios";
import { loginSchema, type LoginFormValues } from "../schemas/auth";

const inputCls =
  "mt-1 block w-full rounded-lg border border-[#B8C1D4] px-3 py-2.5 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

const fieldErrorCls = "mt-1 block text-xs font-medium text-[#B42318]";

function loginErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const serverMessage = err.response?.data?.message;
    if (typeof serverMessage === "string" && serverMessage.trim()) {
      return serverMessage;
    }
    switch (err.response?.status) {
      case 400:
        return "Format permintaan tidak valid. Periksa kembali email dan kata sandi.";
      case 401:
        return "Email atau kata sandi salah.";
      case 403:
        return "Akun Anda tidak aktif. Hubungi admin HRD.";
    }
  }
  return errorMessage(err);
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Already signed in: go straight to the right home
  if (user)
    return (
      <Navigate to={from ?? (user.role === "admin" ? "/admin" : "/")} replace />
    );

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      const u = await login(email, password);
      navigate(from ?? (u.role === "admin" ? "/admin" : "/"), {
        replace: true,
      });
    } catch (err) {
      setError("root", { message: loginErrorMessage(err) });
    }
  });

  return (
    <div className="min-h-screen bg-[#F6F7FB] font-['Plus_Jakarta_Sans',system-ui,sans-serif] text-[#14213D] lg:grid lg:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 bg-[#14213D] p-6 text-white sm:p-10 lg:min-h-screen lg:p-14">
        <span className="text-lg font-extrabold">Absensi WFH</span>
        <div>
          <LiveClock />
          <p className="mt-6 max-w-sm text-white/80">
            Absen dari rumah, cukup satu foto sebagai bukti kamu sedang bekerja.
          </p>
        </div>
      </section>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <form onSubmit={onSubmit} noValidate className="w-full max-w-sm space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold">Masuk</h1>
            <p className="mt-1 text-sm text-[#5A6580]">
              Gunakan akun yang diberikan oleh admin.
            </p>
          </div>

          <label className="block text-sm font-semibold">
            Email
            <input
              className={inputCls}
              type="email"
              autoFocus
              autoComplete="username"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email && (
              <span className={fieldErrorCls}>{errors.email.message}</span>
            )}
          </label>

          <label className="block text-sm font-semibold">
            Kata sandi
            <div className="relative">
              <input
                className={`${inputCls} pr-20`}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-1 my-1 rounded-md px-3 text-sm font-semibold text-[#0A5F67] hover:bg-[#E9F4F5] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
              >
                {showPassword ? "Sembunyi" : "Tampil"}
              </button>
            </div>
            {errors.password && (
              <span className={fieldErrorCls}>{errors.password.message}</span>
            )}
          </label>

          {errors.root && (
            <p
              role="alert"
              className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#B42318]"
            >
              {errors.root.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#0E7C86] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0A5F67] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
          >
            {isSubmitting ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </main>
    </div>
  );
}
