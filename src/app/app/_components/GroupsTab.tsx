import { attributes, Config } from "@/domain/model";
import { producer } from "@/domain/seed";
import { money, num, labels } from "./format";
import { PlanCard } from "./PlanCard";
import type { Procurement } from "./useProcurement";
export function GroupsTab({ app }: { app: Procurement }) {
  const {
    buyers,
    config,
    selected,
    setSelected,
    mode,
    setMode,
    setConfig,
    solution,
    manual,
    overlap,
    invalidateQuotes,
  } = app;
  return (
    <>
      <h2 className="sr-only">Kelompok</h2>
      <div className="row section-title">
        <div className="segmented" data-mode={mode}>
          <button
            aria-pressed={mode === "auto"}
            className={mode === "auto" ? "selected" : ""}
            onClick={() => setMode("auto")}
          >
            Saran solver
          </button>
          <button
            aria-pressed={mode === "manual"}
            className={mode === "manual" ? "selected" : ""}
            onClick={() => setMode("manual")}
          >
            Pilih manual
          </button>
        </div>
        <span className="muted">Partisi optimal · maksimal 10 pembeli</span>
      </div>
      {mode === "manual" ? (
        <>
          <div className="card">
            <h3>Anggota kelompok</h3>
            <div className="checks">
              {buyers.map((b) => (
                <label key={b.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(b.id)}
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [...selected, b.id]
                          : selected.filter((id) => id !== b.id),
                      )
                    }
                  />
                  {b.name}
                </label>
              ))}
            </div>
            <h3>Peta irisan spesifikasi</h3>
            {attributes.map((a) => (
              <div className="overlap" key={a}>
                <b>{labels[a]}</b>
                <div className="chips">
                  {producer.catalog[a].map((v) => (
                    <span
                      className={
                        overlap.values[a].includes(v) ? "match" : "no-match"
                      }
                      key={v}
                    >
                      {v}
                    </span>
                  ))}
                </div>
                <small>
                  {overlap.values[a].length
                    ? "Irisan tersedia"
                    : "Tidak ada irisan"}
                </small>
              </div>
            ))}
            <p className="muted">
              Hijau: diterima seluruh anggota dan tersedia di katalog. Abu-abu:
              di luar irisan.
            </p>
          </div>
          {manual.plan ? (
            <PlanCard p={manual.plan} i={0} app={app} />
          ) : (
            <div className="error card">
              <h3>Kelompok belum layak</h3>
              {manual.issues.map((i, n) => (
                <p key={n}>
                  {i.message}{" "}
                  <b>
                    {i.buyers
                      .map((id) => buyers.find((b) => b.id === id)?.name)
                      .join(", ")}
                  </b>
                </p>
              ))}
              <button onClick={() => setMode("auto")}>
                Lihat kelompok alternatif →
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          {solution.groups.map((p, i) => (
            <PlanCard key={p.ids.join("-")} p={p} i={i} app={app} />
          ))}
          {solution.ungrouped.map((u) => (
            <div className="notice" key={u.buyer.id}>
              <b>{u.buyer.name}: pesan sendiri.</b> {u.reason}
            </div>
          ))}
          {solution.unserved.map((u) => (
            <div className="error card" key={u.buyer.id}>
              <b>{u.buyer.name} tidak terlayani</b>
              {u.issues.map((i, n) => (
                <p key={n}>{i.message}</p>
              ))}
            </div>
          ))}
        </>
      )}
      <details className="card parameters">
        <summary>Parameter simulasi & kemampuan produsen</summary>
        <div className="form-grid">
          {(
            [
              "platform",
              "coordination",
              "communication",
              "stockRate",
              "minimumSaving",
              "deviationWeight",
            ] as const
          ).map((k) => (
            <label key={k}>
              {
                {
                  platform: "Biaya platform / kelompok",
                  coordination: "Biaya waktu admin / kelompok",
                  communication: "Komunikasi / anggota",
                  stockRate: "Penalti nilai stok (rasio)",
                  minimumSaving: "Minimum hemat / anggota",
                  deviationWeight: "Bobot deviasi",
                }[k]
              }
              <input
                type="number"
                min="0"
                step="any"
                value={config[k]}
                onChange={(e) => {
                  setConfig({
                    ...config,
                    [k]: Math.max(0, Number(e.target.value)),
                  });
                  invalidateQuotes();
                }}
              />
            </label>
          ))}
          <label>
            Tujuan pemilihan spesifikasi
            <select
              value={config.objective}
              onChange={(e) => {
                setConfig({
                  ...config,
                  objective: e.target.value as Config["objective"],
                });
                invalidateQuotes();
              }}
            >
              <option value="cost">Biaya minimum</option>
              <option value="ideal">Deviasi minimum</option>
            </select>
          </label>
          <label>
            Tanggal mulai simulasi
            <input
              type="date"
              required
              value={config.date}
              onChange={(e) => {
                if (e.target.value) {
                  setConfig({ ...config, date: e.target.value });
                  invalidateQuotes();
                }
              }}
            />
          </label>
        </div>
        <p>
          MOQ {num(producer.moq)} unit per varian · setup{" "}
          {money(producer.setup)} · lead time {producer.leadDays} hari. Bahan
          premium menambah Rp1.800/unit. Harga dasar:{" "}
          {producer.tiers
            .map((t) => `${num(t.min)}+ unit: ${money(t.price)}`)
            .join(" · ")}
          .
        </p>
      </details>
    </>
  );
}
