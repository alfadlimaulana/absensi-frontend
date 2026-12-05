export const inputCls =
  "mt-1 block w-full rounded-lg border border-[#B8C1D4] px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-[#0E7C86]";

export const fieldErrorCls = "mt-1 block text-xs font-medium text-[#B42318]";

export function EmployeeFormActions({
  isPending,
  onClose,
}: {
  isPending: boolean;
  onClose: () => void;
}) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <button
        type="button"
        onClick={onClose}
        disabled={isPending}
        className="rounded-lg px-4 py-2 text-sm font-semibold text-[#5A6580] hover:bg-[#F6F7FB] focus-visible:outline-2 focus-visible:outline-[#0E7C86]"
      >
        Batal
      </button>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-[#0E7C86] px-4 py-2 text-sm font-bold text-white hover:bg-[#0A5F67] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C86]"
      >
        {isPending ? "Menyimpan..." : "Simpan"}
      </button>
    </div>
  );
}

