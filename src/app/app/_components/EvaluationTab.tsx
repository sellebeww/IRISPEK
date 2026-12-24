import { producer } from "@/domain/seed";
import { solveGroup } from "@/solver";
import { CountUp } from "@/components/CountUp";
import { money, num } from "./format";
import { exportCosts } from "./download";
import { ScenarioTable } from "./ScenarioTable";
import type { Procurement } from "./useProcurement";
export function EvaluationTab({ app }: { app: Procurement }) {
  const {
    buyers,
    config,
    active,
    solution,
    solo,
    baseline,
    totalStock,
    soloStock,
    major,
    samples,
    accepted,
    serving,
  } = app;
  return (
    <>
      <section className="card">
        <span className="eyebrow">PERBANDINGAN YANG SETARA</span>
        <div className="row">
          <h2>Tiga cara membeli. Satu data kebutuhan.</h2>
          <button
            className="secondary"
            onClick={() => exportCosts(solution, buyers, active)}
          >
            Ekspor biaya CSV ↓
          </button>
        </div>
        <p>
          Pembeli yang tidak cocok dengan spesifikasi mayoritas memesan sendiri.
          Seluruh biaya mereka tetap dihitung.
        </p>
        <div className="compare" aria-hidden="true">
          {(
            [
              ["solo", "Pesan sendiri", baseline],
              ["major", "Spesifikasi mayoritas", major.total],
              ["iris", "IRISPEK", solution.cost],
            ] as const
          ).map(([tone, label, total]) => (
            <div className={tone} key={tone}>
              <span>{label}</span>
              <span className="compare-track">
                <i
                  style={{
                    width: `${(total / Math.max(baseline, major.total, solution.cost, 1)) * 100}%`,
                  }}
                />
              </span>
              <b>
                <CountUp value={total} format="money" />
              </b>
            </div>
          ))}
        </div>
        <div
          className="table-wrap"
          role="region"
          tabIndex={0}
          aria-label="Perbandingan tiga cara membeli"
        >
          <table>
            <thead>
              <tr>
                <th>Metrik</th>
                <th>Pesan sendiri</th>
                <th>Spesifikasi mayoritas</th>
                <th className="green">IRISPEK</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Total biaya efektif</td>
                <td>{money(baseline)}</td>
                <td>{money(major.total)}</td>
                <td>
                  <b>{money(solution.cost)}</b>
                </td>
              </tr>
              <tr>
                <td>Biaya / unit kebutuhan terlayani</td>
                <td>
                  {money(
                    baseline /
                      (solo.reduce(
                        (s, p) =>
                          s + buyers.find((b) => b.id === p.ids[0])!.quantity,
                        0,
                      ) || 1),
                  )}
                </td>
                <td>
                  {money(
                    major.total /
                      (buyers
                        .filter((b) => solveGroup([b], producer, config).plan)
                        .reduce((s, b) => s + b.quantity, 0) || 1),
                  )}
                </td>
                <td>
                  {money(
                    solution.cost /
                      (solution.groups
                        .flatMap((p) => p.ids)
                        .reduce(
                          (s, id) =>
                            s + buyers.find((b) => b.id === id)!.quantity,
                          0,
                        ) || 1),
                  )}
                </td>
              </tr>
              <tr>
                <td>Kelebihan stok (unit)</td>
                <td>{num(soloStock)}</td>
                <td>
                  {num(
                    (major.grouped?.allocations.reduce(
                      (s, a) => s + a.excess,
                      0,
                    ) ?? 0) +
                      solo
                        .filter((p) =>
                          major.excluded.some((b) => b.id === p.ids[0]),
                        )
                        .reduce((s, p) => s + p.allocations[0].excess, 0),
                  )}
                </td>
                <td>{num(totalStock)}</td>
              </tr>
              <tr>
                <td>Penalti stok</td>
                <td>
                  {money(
                    solo.reduce((s, p) => s + p.effective - p.procurement, 0),
                  )}
                </td>
                <td>
                  {money(
                    (major.grouped
                      ? major.grouped.effective - major.grouped.procurement
                      : 0) +
                      solo
                        .filter((p) =>
                          major.excluded.some((b) => b.id === p.ids[0]),
                        )
                        .reduce((s, p) => s + p.effective - p.procurement, 0),
                  )}
                </td>
                <td>
                  {money(
                    solution.groups.reduce(
                      (s, p) => s + p.effective - p.procurement,
                      0,
                    ),
                  )}
                </td>
              </tr>
              <tr>
                <td>Pengadaan, termasuk koordinasi & platform</td>
                <td>{money(solo.reduce((s, p) => s + p.procurement, 0))}</td>
                <td>
                  {money(
                    (major.grouped?.procurement ?? 0) +
                      solo
                        .filter((p) =>
                          major.excluded.some((b) => b.id === p.ids[0]),
                        )
                        .reduce((s, p) => s + p.procurement, 0),
                  )}
                </td>
                <td>
                  {money(
                    solution.groups.reduce((s, p) => s + p.procurement, 0),
                  )}
                </td>
              </tr>
              <tr>
                <td>Terlayani, seluruh batas terpenuhi</td>
                <td>
                  {solo.length}/{buyers.length}
                </td>
                <td>
                  {buyers.length - major.unserved}/{buyers.length}
                </td>
                <td>
                  {serving}/{buyers.length}
                </td>
              </tr>
              <tr>
                <td>Tidak masuk kelompok bersama</td>
                <td>{buyers.length}</td>
                <td>{major.excluded.length}</td>
                <td>{solution.ungrouped.length + solution.unserved.length}</td>
              </tr>
              <tr>
                <td>Deviasi rata-rata per pembeli terlayani</td>
                <td>
                  {num(
                    solo
                      .flatMap((p) => p.allocations)
                      .reduce((s, a) => s + a.deviation, 0) /
                      (solo.length || 1),
                  )}
                </td>
                <td>
                  {num(
                    [
                      ...(major.grouped?.allocations ?? []),
                      ...solo
                        .filter((p) =>
                          major.excluded.some((b) => b.id === p.ids[0]),
                        )
                        .flatMap((p) => p.allocations),
                    ].reduce((s, a) => s + a.deviation, 0) /
                      (buyers.length - major.unserved || 1),
                  )}
                </td>
                <td>
                  {num(
                    solution.groups
                      .flatMap((p) => p.allocations)
                      .reduce((s, a) => s + a.deviation, 0) / (serving || 1),
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="notice">
          {!serving
            ? "Tidak ada pembeli terlayani. Belum ada penghematan yang dapat dinilai."
            : solution.cost < baseline
              ? "IRISPEK lebih murah daripada pesan sendiri."
              : "IRISPEK tidak memberi penghematan dibanding pesan sendiri pada parameter ini."}{" "}
          {solution.cost < major.total
            ? "Lebih murah juga daripada mode mayoritas."
            : "Tidak lebih murah daripada mode mayoritas."}
        </div>
        {solution.unserved.length > 0 && (
          <p className="error">
            Sebagian pembeli tidak terlayani. Total biaya hanya mencakup yang
            terlayani; jangan membandingkan penghematan tanpa melihat cakupan.
          </p>
        )}
        <p className="muted">
          Mode mayoritas tidak menjamin rasionalitas biaya individual. Lihat
          biaya individual IRISPEK di kartu kelompok. Penerimaan sampel saat
          ini:{" "}
          {samples.length
            ? `${num((accepted / samples.length) * 100)}%`
            : "belum diukur"}
          .
        </p>
      </section>
      <section className="card">
        <h3>Hasil seluruh skenario</h3>
        <p>
          Ringkasan menggunakan seed masing-masing skenario; tabel di atas
          memakai data aktif yang dapat Anda ubah.
        </p>
        <ScenarioTable />
      </section>
    </>
  );
}
