import { tabs } from "./format";
import type { Procurement } from "./useProcurement";
export function Header({ app }: { app: Procurement }) {
  const { tab, etag, saving, saveFailed, dirty, save } = app;
  return (
    <header>
      <div>
        Workspace <span>/</span> <b>{tabs[tab]}</b>
      </div>
      <div className="row">
        <span className="simulation">● Mode simulasi</span>
        <span
          className={
            "save-state " + (dirty ? (saveFailed ? "failed" : "unsaved") : "")
          }
        >
          {saving
            ? "Menyimpan…"
            : dirty
              ? saveFailed
                ? "✕ Gagal disimpan"
                : "● Belum disimpan"
              : "✓ Tersimpan"}
        </span>
        <button
          className="secondary"
          disabled={!etag || saving || !dirty}
          onClick={save}
        >
          {saving ? "Menyimpan…" : "Simpan perubahan"}
        </button>
      </div>
    </header>
  );
}
