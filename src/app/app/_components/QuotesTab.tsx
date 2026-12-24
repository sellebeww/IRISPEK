import { producer } from "@/domain/seed";
import { money, day } from "./format";
import { Stat } from "./Stat";
import type { Procurement } from "./useProcurement";
export function QuotesTab({ app }: { app: Procurement }) {
  const {
    buyers,
    config,
    quotes,
    setQuotes,
    setSampleHistory,
    setReject,
    setRejectAttr,
    setRejectNote,
    setRevision,
    setConsent,
    showSuggestions,
    samples,
    accepted,
    sample,
  } = app;
  return (
    <>
      <h2 className="sr-only">Penawaran</h2>
      <div className="stat-grid">
        <Stat
          label="Penerimaan sampel"
          value={
            samples.length ? (accepted / samples.length) * 100 : "Belum ada"
          }
          suffix="%"
          note={`${accepted} diterima dari ${samples.length} respons lintas putaran`}
        />
        <Stat
          label="Kelompok disetujui"
          value={quotes.filter((q) => q.status === "disetujui").length}
          note="Harus disetujui semua anggota"
        />
      </div>
      {!quotes.length && (
        <div className="card empty">
          <h2>Uji kecocokan sebelum pengadaan.</h2>
          <p>
            Buat penawaran dari kelompok yang layak, lalu catat persetujuan
            sampel setiap pembeli.
          </p>
          <button onClick={showSuggestions}>Pilih kelompok →</button>
        </div>
      )}
      {quotes.map((q) => (
        <article className="card" key={q.groupKey}>
          <div className="row">
            <h3>Penawaran {q.groupKey.toUpperCase()}</h3>
            <span className={"badge " + (q.status === "ditolak" ? "red" : "")}>
              {q.status}
            </span>
          </div>
          <p>
            {money(q.plan.unitPrice)} / unit · setup {money(q.plan.setup)} ·
            total pengadaan {money(q.plan.procurement)} · berlaku sampai{" "}
            {day(q.expires)}
          </p>
          {q.plan.ids.map((id) => {
            const s = q.samples.find((s) => s.buyerId === id);
            return (
              <div className="sample-row" key={id}>
                <b>{buyers.find((b) => b.id === id)?.name}</b>
                <span>
                  {s?.result ?? "Menunggu sampel"}
                  {s?.note && (
                    <small>
                      {s.attribute}: {s.note}
                    </small>
                  )}
                </span>
                <div className="row">
                  <button
                    className="secondary"
                    disabled={
                      s?.result === "ditolak" ||
                      s?.result === "diterima" ||
                      config.date > q.expires
                    }
                    onClick={() => sample(q.groupKey, id, "diterima")}
                  >
                    Terima
                  </button>
                  <button
                    className="text-button"
                    disabled={
                      s?.result !== "ditolak" && config.date > q.expires
                    }
                    onClick={() => {
                      setReject({ key: q.groupKey, id });
                      setRejectAttr(s?.attribute ?? "bahan");
                      setRejectNote(s?.note ?? "");
                      setRevision(
                        String(producer.catalog[s?.attribute ?? "bahan"][0]),
                      );
                      setConsent(false);
                    }}
                  >
                    {s?.result === "ditolak"
                      ? "Tinjau & hitung ulang"
                      : "Tolak"}
                  </button>
                </div>
              </div>
            );
          })}
          {q.status === "ditolak" && (
            <div className="notice">
              Pengadaan diblokir. Tinjau alasan bersama pembeli, setujui batas
              baru, lalu hitung ulang; atau bubarkan kelompok.
              <button
                className="text-button"
                onClick={() => {
                  setSampleHistory((h) => [...h, ...q.samples]);
                  setQuotes(quotes.filter((x) => x.groupKey !== q.groupKey));
                }}
              >
                Bubarkan
              </button>
            </div>
          )}
          {q.status === "disetujui" && (
            <p className="green">
              ✓ Semua anggota menerima sampel. Rencana siap dalam simulasi;
              tidak ada transaksi nyata.
            </p>
          )}
        </article>
      ))}
    </>
  );
}
