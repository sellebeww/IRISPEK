import { CountUp } from "@/components/CountUp";
export function Stat({
  label,
  value,
  format,
  suffix,
  note,
  accent = false,
}: {
  label: string;
  value: number | string;
  format?: "money";
  suffix?: string;
  note: string;
  accent?: boolean;
}) {
  return (
    <article className={"stat " + (accent ? "accent" : "")}>
      <small>{label}</small>
      <strong>
        {typeof value === "number" ? (
          <CountUp value={value} format={format} suffix={suffix} />
        ) : (
          value
        )}
      </strong>
      <span>{note}</span>
    </article>
  );
}
