import { attributes, Plan } from "@/domain/model";
import { producer } from "@/domain/seed";
import { money, num, labels } from "./format";
import type { Procurement } from "./useProcurement";
export function PlanCard({
  app,
  p,
  i,
}: {
  app: Procurement;
  p: Plan;
  i: number;
}) {
  const { buyers, offer } = app;
  return (
    <article className="card plan">
      <div className="row">
        <div>
          <span className="eyebrow">
            {p.ids.length > 1 ? "KELOMPOK" : "PESAN SENDIRI"}{" "}
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3>
            {p.ids
              .map((id) => buyers.find((b) => b.id === id)?.name)
              .join(" · ")}
          </h3>
        </div>
        <span className="badge">Batas terpenuhi</span>
      </div>
      <div className="specs">
        {attributes.map((a) => (
          <span key={a}>
            {labels[a]} <b>{p.spec[a]}</b>
          </span>
        ))}
      </div>
      <div className="row metrics">
        <span>
          <small>Jumlah produksi</small>
          <b>{num(p.quantity)} unit</b>
        </span>
        <span>
          <small>Harga satuan</small>
          <b>{money(p.unitPrice)}</b>
        </span>
        <span>
          <small>Total efektif</small>
          <b>{money(p.effective)}</b>
        </span>
      </div>
      <div
        className="table-wrap"
        role="region"
        tabIndex={0}
        aria-label={`Rincian biaya kelompok ${i + 1}`}
      >
        <table>
          <thead>
            <tr>
              <th>Pembeli</th>
              <th>Alokasi / stok lebih</th>
              <th>Biaya efektif</th>
              <th>Efektif/unit kebutuhan</th>
              <th>Hemat vs sendiri</th>
              <th>Deviasi</th>
            </tr>
          </thead>
          <tbody>
            {p.allocations.map((a) => (
              <tr key={a.buyerId}>
                <td>{buyers.find((b) => b.id === a.buyerId)?.name}</td>
                <td>
                  {a.units} / +{a.excess}
                </td>
                <td>{money(a.effective)}</td>
                <td>
                  {money(
                    a.effective /
                      buyers.find((b) => b.id === a.buyerId)!.quantity,
                  )}
                </td>
                <td className="green">
                  {money(a.saving)}
                  <span className="meter" aria-hidden="true">
                    <i
                      style={{
                        width: `${Math.max(0, (a.saving / a.solo) * 100)}%`,
                      }}
                    />
                  </span>
                </td>
                <td>{num(a.deviation)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details>
        <summary>Rincian biaya pengadaan</summary>
        <p>
          Setup {money(p.setup)} · koordinasi {money(p.coordination)} · platform{" "}
          {money(p.platform)} · cetak desain {money(producer.design)} per
          pembeli. Pengadaan {money(p.procurement)}, penalti stok{" "}
          {money(p.effective - p.procurement)}. Pengiriman sesuai zona per
          pembeli; setup dan biaya bersama dibagi proporsional kebutuhan.
        </p>
      </details>
      <button className="secondary" onClick={() => offer(p)}>
        Buat penawaran simulasi ↗
      </button>
    </article>
  );
}
