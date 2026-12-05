import { useMemo, useState } from "react";
import AdminShell from "../components/AdminShell";
import PhotoModal from "../components/PhotoModal";
import { useAdminAttendance, type AdminRow } from "../hooks/useAdminAttendance";
import { errorMessage } from "../lib/axios";

type Status = "absent" | "working" | "done";
type Filter = "all" | Status;

const statusOf = (r: AdminRow): Status =>
  !r.check_in_at ? "absent" : !r.check_out_at ? "working" : "done";

const STATUS_UI: Record<Status, { label: string; cls: string }> = {
  absent: { label: "Belum absen", cls: "bg-[#FFF4D6] text-[#8A5A00]" },
  working: { label: "Bekerja", cls: "bg-[#E9F4F5] text-[#0A5F67]" },
  done: { label: "Selesai", cls: "bg-[#E7F6EE] text-[#1B7A4B]" },
};

const fmtTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--:--";

function fmtDuration(a: string | null, b: string | null) {
  if (!a || !b) return "-";
  const mins = Math.max(0, Math.round((+new Date(b) - +new Date(a)) / 60000));
  return `${Math.floor(mins / 60)}j ${mins % 60}m`;
}

function exportCsv(rows: AdminRow[], date: string) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    ["Nama", "Departemen", "Masuk", "Pulang", "Durasi", "Status"]
      .map(esc)
      .join(","),
    ...rows.map((r) =>
      [
        r.name,
        r.department ?? "",
        fmtTime(r.check_in_at),
        fmtTime(r.check_out_at),
        fmtDuration(r.check_in_at, r.check_out_at),
        STATUS_UI[statusOf(r)].label,
      ]
        .map(esc)
        .join(","),
    ),
  ];
  const url = URL.createObjectURL(
    new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `absensi-${date}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Thumb({
  url,
  label,
  onOpen,
}: {
  url: string | null;
  label: string;
  onOpen: () => void;
}) {
  if (!url)
    return (
      <span className="grid h-10 w-10 place-items-center rounded-lg border border-dashed border-[#DDE2EC] text-xs text-[#B8C1D4]">
        -
      </span>
    );
  return (
    <button
      onClick={onOpen}
      aria-label={label}
      className="h-10 w-10 overflow-hidden rounded-lg border border-[#DDE2EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
    >
      <img
        src={url}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </button>
  );
}

export default function AdminPage() {
  const [date, setDate] = useState(() =>
    new Date().toLocaleDateString("sv-SE"),
  ); // YYYY-MM-DD, local
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState<{ url: string; title: string } | null>(
    null,
  );

  const { data, isLoading, isError, error } = useAdminAttendance(date);

  const counts = useMemo(() => {
    const c = { all: 0, absent: 0, working: 0, done: 0 };
    data?.forEach((r) => {
      c.all++;
      c[statusOf(r)]++;
    });
    return c;
  }, [data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter(
      (r) =>
        (filter === "all" || statusOf(r) === filter) &&
        (!q || r.name.toLowerCase().includes(q)),
    );
  }, [data, filter, query]);

  const tabs: { key: Filter; label: string }[] = [
    { key: "all", label: "Semua karyawan" },
    { key: "working", label: "Bekerja" },
    { key: "done", label: "Selesai" },
    { key: "absent", label: "Belum absen" },
  ];

  return (
    <AdminShell>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Summary strip doubles as the status filter */}
        <section
          className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#33426A] sm:grid-cols-4"
          aria-label="Ringkasan kehadiran"
        >
          {tabs.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                aria-pressed={active}
                onClick={() => setFilter(t.key)}
                className={`bg-[#14213D] p-5 text-left text-white transition focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white ${
                  active
                    ? "shadow-[inset_0_-4px_0_#2BB5C0] bg-[#1B2C50]"
                    : "hover:bg-[#1B2C50]"
                }`}
              >
                <span className="block text-4xl font-extrabold tabular-nums sm:text-5xl">
                  {isLoading ? "-" : counts[t.key]}
                </span>
                <span className="mt-1 block text-sm text-white/70">
                  {t.label}
                </span>
              </button>
            );
          })}
        </section>

        <section className="rounded-2xl border border-[#DDE2EC] bg-white">
          <div className="flex flex-wrap items-end gap-3 border-b border-[#DDE2EC] p-4">
            <label className="text-sm font-semibold">
              Tanggal
              <input
                type="date"
                value={date}
                max={new Date().toLocaleDateString("sv-SE")}
                onChange={(e) => e.target.value && setDate(e.target.value)}
                className="mt-1 block rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
              />
            </label>
            <label className="min-w-[12rem] flex-1 text-sm font-semibold">
              Cari karyawan
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nama karyawan"
                className="mt-1 block w-full rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
              />
            </label>
            <button
              onClick={() => exportCsv(rows, date)}
              disabled={rows.length === 0}
              className="rounded-lg bg-[#0E7C86] px-4 py-2 text-sm font-bold text-white hover:bg-[#0A5F67] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
            >
              Unduh CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-[#5A6580]">
                <tr className="border-b border-[#DDE2EC]">
                  <th className="px-4 py-3 font-semibold">Karyawan</th>
                  <th className="px-4 py-3 font-semibold">Masuk</th>
                  <th className="px-4 py-3 font-semibold">Pulang</th>
                  <th className="px-4 py-3 font-semibold">Durasi</th>
                  <th className="px-4 py-3 font-semibold">Foto</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE2EC]">
                {rows.map((r) => {
                  const s = STATUS_UI[statusOf(r)];
                  return (
                    <tr key={r.employee_id}>
                      <td className="px-4 py-3">
                        <span className="block font-semibold">{r.name}</span>
                        {r.department && (
                          <span className="text-[#5A6580]">{r.department}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {fmtTime(r.check_in_at)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {fmtTime(r.check_out_at)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {fmtDuration(r.check_in_at, r.check_out_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Thumb
                            url={r.check_in_photo_url}
                            label={`Foto masuk ${r.name}`}
                            onOpen={() =>
                              setViewing({
                                url: r.check_in_photo_url!,
                                title: `${r.name}, masuk ${fmtTime(r.check_in_at)}`,
                              })
                            }
                          />
                          <Thumb
                            url={r.check_out_photo_url}
                            label={`Foto pulang ${r.name}`}
                            onOpen={() =>
                              setViewing({
                                url: r.check_out_photo_url!,
                                title: `${r.name}, pulang ${fmtTime(r.check_out_at)}`,
                              })
                            }
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-1 text-xs font-bold ${s.cls}`}
                        >
                          {s.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {isLoading && (
              <p className="p-6 text-sm text-[#5A6580]">
                Memuat data absensi...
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
                Tidak ada karyawan yang cocok dengan filter ini.
              </p>
            )}
          </div>
        </section>
      </main>

      {viewing && (
        <PhotoModal
          url={viewing.url}
          title={viewing.title}
          onClose={() => setViewing(null)}
        />
      )}
    </AdminShell>
  );
}
