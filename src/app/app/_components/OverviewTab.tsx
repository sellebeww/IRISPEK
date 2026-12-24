import { num } from "./format";
import { PlanCard } from "./PlanCard";
import { Stat } from "./Stat";
import type { Procurement } from "./useProcurement";
export function OverviewTab({ app }: { app: Procurement }) {
  const {
    buyers,
    showSuggestions,
    solution,
    baseline,
    totalStock,
    soloStock,
    serving,
  } = app;
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">LEBIH COCOK, LEBIH HEMAT</span>
          <h2>
            Mulai dari batas kebutuhan.
            <br />
            Bukan dari kompromi.
          </h2>
          <p>
            {serving} pembeli dapat dilayani dengan seluruh batas terpenuhi.
            <br />
            Lihat kelompok yang masuk akal untuk setiap usaha.
          </p>
          <button onClick={showSuggestions}>
            Lihat saran kelompok <span>→</span>
          </button>
        </div>
        <div className="diagram">
          <div className="orbit one">
            Kebutuhan
            <br />
            <b>Anda</b>
          </div>
          <span className="lens" aria-hidden="true" />
          <div className="orbit two">
            Kebutuhan
            <br />
            <b>Bersama</b>
          </div>
          <span className="intersection-label">✓ Cocok</span>
          <small>Irisan spesifikasi yang diterima</small>
        </div>
      </section>
      <section className="stat-grid">
        <Stat
          label="Penghematan efektif"
          value={baseline - solution.cost}
          format="money"
          note={`${baseline ? num(((baseline - solution.cost) / baseline) * 100) : 0}% dibanding pesan sendiri`}
          accent
        />
        <Stat
          label="Total biaya efektif"
          value={solution.cost}
          format="money"
          note="Termasuk koordinasi & risiko stok"
        />
        <Stat
          label="Kelebihan stok"
          value={totalStock}
          suffix=" unit"
          note={`Pesan sendiri: ${num(soloStock)} unit`}
        />
        <Stat
          label="Kepatuhan batas"
          value={serving ? 100 : "Tidak ada"}
          suffix="%"
          note={`${serving}/${buyers.length} pembeli terlayani`}
        />
      </section>
      <div className="section-title">
        <h2>Kelompok yang direkomendasikan</h2>
        <button className="text-button" onClick={showSuggestions}>
          Lihat semua →
        </button>
      </div>
      {solution.groups.map((p, i) => (
        <PlanCard key={p.ids.join("-")} p={p} i={i} app={app} />
      ))}
    </>
  );
}
