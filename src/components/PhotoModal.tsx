import { useEffect } from "react";

type Props = { url: string; title: string; onClose: () => void };

export default function PhotoModal({ url, title, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/80 p-4"
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg overflow-hidden rounded-2xl bg-white">
        <img src={url} alt={title} className="max-h-[70vh] w-full object-contain bg-[#F6F7FB]" />
        <div className="flex items-center justify-between gap-4 p-4">
          <p className="font-semibold text-[#14213D]">{title}</p>
          <button
            autoFocus
            onClick={onClose}
            className="rounded-lg bg-[#14213D] px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}