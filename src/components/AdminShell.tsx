import { useAuth } from "../lib/auth";
import { Link, NavLink } from "react-router-dom";

const tabs = [
  { to: "/admin", label: "Absensi", end: true },
  { to: "/admin/employees", label: "Karyawan", end: false },
  { to: "/admin/departments", label: "Departemen", end: false },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-[#F6F7FB] font-['Plus_Jakarta_Sans',system-ui,sans-serif] text-[#14213D]">
      <header className="border-b border-[#DDE2EC] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4">
          <div className="flex flex-wrap items-center gap-x-6">
            <div className="flex items-center gap-2 py-3">
              <span className="text-lg font-extrabold">Absensi WFH</span>
              <span className="rounded-md bg-[#E9F4F5] px-2 py-0.5 text-sm font-bold text-[#0A5F67]">
                Admin
              </span>
            </div>
            <nav aria-label="Menu admin" className="flex gap-1">
              {tabs.map((t) => (
                <NavLink
                  key={t.to}
                  to={t.to}
                  end={t.end}
                  className={({ isActive }) =>
                    `border-b-2 px-3 py-4 text-sm font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0E7C86] ${
                      isActive
                        ? "border-[#0E7C86] text-[#14213D]"
                        : "border-transparent text-[#5A6580] hover:text-[#14213D]"
                    }`
                  }
                >
                  {t.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-[#5A6580] sm:inline">
              {user?.name}
            </span>
            <Link
              to="/"
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#0A5F67] hover:bg-[#E9F4F5] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
            >
              Absen Saya
            </Link>
            <button
              onClick={logout}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#5A6580] hover:bg-[#F6F7FB] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
