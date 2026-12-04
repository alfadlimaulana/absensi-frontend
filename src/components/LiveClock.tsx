import { useEffect, useState } from "react";

export default function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString("en-GB"); // 14:05:09
  const date = now.toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <div>
      <p className="text-5xl font-extrabold tabular-nums tracking-tight sm:text-7xl" aria-label={`Pukul ${time}`}>
        {time}
      </p>
      <p className="mt-2 text-base text-white/70 sm:text-lg">{date}</p>
    </div>
  );
}
