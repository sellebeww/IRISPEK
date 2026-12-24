import { num, day } from "./format";
import type { Procurement } from "./useProcurement";
export function BuyersTab({ app }: { app: Procurement }) {
  const { buyers, setEditing, setFormError } = app;
  return (
    <>
      <div className="section-title">
        <h2>{buyers.length} pembeli, kebutuhan yang beragam</h2>
        <span className="muted">Klik ubah untuk menyusun batas kebutuhan</span>
      </div>
      <div
        className="card table-wrap"
        role="region"
        tabIndex={0}
        aria-label="Daftar pembeli"
      >
        <table>
          <thead>
            <tr>
              <th>Usaha</th>
              <th>Zona</th>
              <th>Kebutuhan</th>
              <th>Tenggat</th>
              <th>Batas utama</th>
              <th>
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {buyers.map((b, i) => (
              <tr key={b.id}>
                <td>
                  <span className="buyer-icon">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <b>{b.name}</b>
                </td>
                <td>{b.zone}</td>
                <td>{num(b.quantity)} unit</td>
                <td>{day(b.deadline)}</td>
                <td>
                  {b.bounds.bahan.choices?.join(", ")} ·{" "}
                  {b.bounds.panjang.min ?? b.bounds.panjang.choices?.[0]} cm
                </td>
                <td>
                  <button
                    className="text-button"
                    onClick={() => (
                      setFormError(""),
                      setEditing(structuredClone(b))
                    )}
                  >
                    Ubah ↗
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        Wajib harus terpenuhi. Fleksibel adalah pilihan atau rentang yang masih
        diterima, dengan preferensi ideal sebagai penentu deviasi.
      </p>
    </>
  );
}
