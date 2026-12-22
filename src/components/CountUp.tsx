"use client";
import { useEffect, useRef, useState } from "react";
const rupiah = (options: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    ...options,
  });
// Named formats, because a Server Component cannot pass a function as a prop.
const formats = {
  money: rupiah({ maximumFractionDigits: 0 }),
  compact: rupiah({ notation: "compact", maximumFractionDigits: 1 }),
  number: new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }),
};
const DURATION = 900;
// The server renders the final value; counting is only an enhancement.
export function CountUp({
  value,
  format = "number",
  suffix = "",
}: {
  value: number;
  format?: keyof typeof formats;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null),
    current = useRef(0),
    [shown, setShown] = useState(value);
  useEffect(() => {
    let frame = 0;
    const from = current.current;
    const io = new IntersectionObserver(([entry]) => {
      // Off screen the true value stays in place, never a misleading zero.
      if (
        !entry.isIntersecting ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return setShown(value);
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / DURATION));
        current.current =
          t === 1 ? value : from + (value - from) * (1 - (1 - t) ** 4);
        setShown(current.current);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span ref={ref} className="count">
      {formats[format].format(shown)}
      {suffix}
    </span>
  );
}
