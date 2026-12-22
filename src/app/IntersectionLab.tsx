"use client";
import { useState } from "react";
import { buyers, producer } from "@/domain/seed";
import { intersection } from "@/solver";
const TOLERANCE = 2,
  sizes = producer.catalog.panjang.map(Number),
  first = sizes[0],
  last = sizes[sizes.length - 1],
  start = first - TOLERANCE,
  span = last + TOLERANCE - start,
  members = buyers.slice(0, 3),
  tones = ["blue", "orange", "teal"],
  initial = [18, 20, 21];
const at = (v: number) => `${((v - start) / span) * 100}%`;
const list = new Intl.ListFormat("id-ID");
export function IntersectionLab() {
  const [centers, setCenters] = useState(initial);
  const low = Math.max(...centers) - TOLERANCE,
    high = Math.min(...centers) + TOLERANCE;
  const matches = intersection(
    members.map((b, i) => ({
      ...b,
      bounds: {
        ...b.bounds,
        panjang: {
          type: "wajib_rentang",
          min: centers[i] - TOLERANCE,
          max: centers[i] + TOLERANCE,
          ideal: centers[i],
          weight: 1,
        },
      },
    })),
    producer,
  ).values.panjang;
  return (
    <div className="lab" data-reveal>
      <div className="lab-head">
        <h3>Geser batasnya, lihat irisannya.</h3>
        <p>
          Contoh panjang kemasan dengan toleransi {TOLERANCE} cm ke dua arah.
          Irisan dihitung oleh solver yang sama dengan aplikasi.
        </p>
      </div>
      <div className="lab-rows">
        {members.map((b, i) => (
          <div className={"lab-row " + tones[i]} key={b.id}>
            <label htmlFor={"lab-" + b.id}>
              <b>{b.name}</b>
              <span>
                {centers[i] - TOLERANCE}–{centers[i] + TOLERANCE} cm
              </span>
            </label>
            <div className="lab-track">
              <span
                className="lab-shared"
                data-empty={low > high}
                style={{
                  left: at(Math.min(low, high)),
                  right: `calc(100% - ${at(Math.max(low, high))})`,
                }}
              />
              <span
                className="lab-band"
                style={{
                  left: at(centers[i] - TOLERANCE),
                  width: `${((TOLERANCE * 2) / span) * 100}%`,
                }}
              />
              <input
                id={"lab-" + b.id}
                type="range"
                min={first}
                max={last}
                value={centers[i]}
                aria-valuetext={`${centers[i] - TOLERANCE} sampai ${centers[i] + TOLERANCE} cm`}
                onChange={(e) =>
                  setCenters(
                    centers.map((c, n) => (n === i ? +e.target.value : c)),
                  )
                }
              />
            </div>
          </div>
        ))}
        <div className="lab-row lab-catalog" aria-hidden="true">
          <span>Ukuran katalog</span>
          <div className="lab-track">
            {sizes.map((v) => (
              <span
                key={v}
                className="lab-size"
                data-match={matches.includes(v)}
                style={{ left: at(v) }}
              >
                {v}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="lab-result" role="status" data-match={matches.length > 0}>
        {matches.length
          ? `Cocok: ${list.format(matches.map(String))} cm diterima ketiganya.`
          : "Tidak ada ukuran katalog yang diterima ketiganya. IRISPEK tidak akan memaksakan kelompok ini."}
      </p>
    </div>
  );
}
