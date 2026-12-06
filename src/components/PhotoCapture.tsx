import { useEffect, useMemo, useRef, useState } from "react";
import imageCompression from "browser-image-compression";

const MAX_UPLOAD_MB = 3;
const COMPRESS_TARGET_MB = 0.3;
const MAX_DIMENSION = 1600;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
  onError: (message: string) => void;
  disabled?: boolean;
};

export default function PhotoCapture({
  file,
  onChange,
  onError,
  disabled,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [compressing, setCompressing] = useState(false);
  const busy = disabled || compressing;
  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  async function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!picked) return;
    if (!ALLOWED_TYPES.includes(picked.type))
      return onError("Format foto harus JPEG, PNG, atau WebP.");
    if (picked.size > MAX_UPLOAD_MB * 1024 * 1024)
      return onError(`Ukuran foto maksimal ${MAX_UPLOAD_MB} MB.`);

    setCompressing(true);
    try {
      const compressed = await imageCompression(picked, {
        maxSizeMB: COMPRESS_TARGET_MB,
        maxWidthOrHeight: MAX_DIMENSION,
        useWebWorker: true,
        fileType: "image/jpeg",
        initialQuality: 0.8,
      });
      onChange(compressed);
    } catch {
      // Compression failed: fall back to the original (already <= MAX_UPLOAD_MB).
      onChange(picked);
    } finally {
      setCompressing(false);
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="user" // opens the front camera on phones
        className="sr-only"
        onChange={handlePick}
        disabled={busy}
      />

      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-[#DDE2EC]">
          <img
            src={preview}
            alt="Foto bukti kerja"
            className="aspect-[4/3] w-full object-cover"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="absolute bottom-3 right-3 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-[#14213D] shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
          >
            Ganti foto
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B8C1D4] bg-[#F6F7FB] text-[#14213D] transition hover:border-[#0E7C86] hover:bg-[#E9F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          <span className="font-semibold">
            {compressing ? "Memproses foto..." : "Ambil atau pilih foto"}
          </span>
          <span className="max-w-[16rem] text-center text-sm text-[#5A6580]">
            {compressing
              ? "Mengompres foto agar hemat kuota."
              : "Tunjukkan dirimu sedang bekerja dari rumah"}
          </span>
        </button>
      )}
      {compressing && (
        <p role="status" className="mt-2 text-sm text-[#5A6580]">
          Memproses foto...
        </p>
      )}
    </div>
  );
}
