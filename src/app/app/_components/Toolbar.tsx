import { useRef } from "react";
import { scenarios } from "@/domain/seed";
import { download } from "./download";
import type { Procurement } from "./useProcurement";
export function Toolbar({ app }: { app: Procurement }) {
  const { buyers, active, mode, currentState, reset, importFile } = app;
  const importRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <div className="data-toolbar">
        <span>Data lokal · {buyers.length} pembeli</span>
        <div>
          <button
            className="text-button"
            onClick={() =>
              download(
                JSON.stringify(currentState, null, 2),
                "irispek-" + active + ".json",
              )
            }
          >
            Ekspor JSON ↓
          </button>
          <button
            className="text-button"
            onClick={() => importRef.current?.click()}
          >
            Impor JSON ↑
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            hidden
            aria-label="Impor cadangan JSON"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importFile(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>
      <div className="scenario-bar">
        <div>
          <b>Laboratorium skenario</b>
          <small>Jalankan kasus yang sama di semua mode.</small>
        </div>
        <select
          aria-label="Skenario"
          value={active}
          onChange={(e) => reset(e.target.value)}
        >
          {scenarios.map(([id, title]) => (
            <option key={id} value={id}>
              {id} · {title}
            </option>
          ))}
        </select>
        <button className="text-button" onClick={() => reset(active)}>
          Muat ulang ↻
        </button>
      </div>
    </>
  );
}
