import { attributes, Attribute } from "@/domain/model";
import { producer } from "@/domain/seed";
import { Modal } from "@/components/Modal";
import { labels } from "./format";
import type { Procurement } from "./useProcurement";
export function SampleModal({
  app,
  reject,
}: {
  app: Procurement;
  reject: NonNullable<Procurement["reject"]>;
}) {
  const {
    setReject,
    rejectAttr,
    setRejectAttr,
    rejectNote,
    setRejectNote,
    revision,
    setRevision,
    consent,
    setConsent,
    sample,
    revise,
  } = app;
  return (
    <Modal label="Tinjau sampel" onClose={() => setReject(null)}>
      <div className="modal">
        <h2>Tinjau sampel</h2>
        <label>
          Atribut penyebab
          <select
            value={rejectAttr}
            onChange={(e) => {
              const a = e.target.value as Attribute;
              setRejectAttr(a);
              setRevision(String(producer.catalog[a][0]));
            }}
          >
            {attributes.map((a) => (
              <option key={a} value={a}>
                {labels[a]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Alasan / catatan
          <textarea
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            placeholder="Jelaskan ketidakcocokan sampel"
          />
        </label>
        <button
          disabled={!rejectNote.trim()}
          onClick={() => {
            sample(reject.key, reject.id, "ditolak", rejectAttr, rejectNote);
            setReject(null);
          }}
        >
          Catat penolakan
        </button>
        <hr />
        <h3>Usulan batas baru (wajib tepat)</h3>
        <label>
          Nilai yang diterima
          <select
            value={revision}
            onChange={(e) => setRevision(e.target.value)}
          >
            {producer.catalog[rejectAttr].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          Pembeli menyetujui perubahan batas ini.
        </label>
        {(!consent || !rejectNote.trim()) && (
          <p className="muted">
            Isi alasan penolakan dan centang persetujuan pembeli untuk mengubah
            batas.
          </p>
        )}
        <div className="row">
          <button disabled={!consent || !rejectNote.trim()} onClick={revise}>
            Ubah batas & hitung ulang
          </button>
          <button className="secondary" onClick={() => setReject(null)}>
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
}
