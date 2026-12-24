import { Attribute, Bound } from "@/domain/model";
import { producer } from "@/domain/seed";
import { accepts as acceptsBound } from "@/domain/validation";
import { labels } from "./format";
export function BoundEditor({
  attribute: a,
  bound: r,
  update,
}: {
  attribute: Attribute;
  bound: Bound;
  update: (b: Bound) => void;
}) {
  return (
    <fieldset>
      <legend>{labels[a]}</legend>
      <div className="form-grid">
        <label>
          Tipe batas
          <select
            value={r.type}
            onChange={(e) => {
              const type = e.target.value as Bound["type"];
              const isChoice =
                type === "wajib_tepat" || type === "fleksibel_pilihan";
              update({
                ...r,
                type,
                choices: isChoice ? [r.ideal] : undefined,
                min: isChoice ? undefined : Number(producer.catalog[a][0]),
                max: isChoice ? undefined : Number(producer.catalog[a].at(-1)),
              });
            }}
          >
            <option value="wajib_tepat">Wajib tepat</option>
            {a !== "bahan" && (
              <option value="wajib_rentang">Wajib rentang</option>
            )}
            {a !== "bahan" && (
              <option value="fleksibel_rentang">Fleksibel rentang</option>
            )}
            <option value="fleksibel_pilihan">Fleksibel pilihan</option>
          </select>
        </label>
        <label>
          Preferensi ideal
          <select
            value={String(r.ideal)}
            onChange={(e) =>
              update({
                ...r,
                ideal: a === "bahan" ? e.target.value : Number(e.target.value),
              })
            }
          >
            {[...new Set([r.ideal, ...producer.catalog[a]])]
              .filter((v) => acceptsBound(r, v))
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        </label>
        {r.choices ? (
          <div className="choice-editor">
            <span>
              {r.type === "wajib_tepat" ? "Nilai wajib" : "Pilihan diterima"}
            </span>
            {producer.catalog[a].map((v) => (
              <label className="check" key={v}>
                <input
                  type={r.type === "wajib_tepat" ? "radio" : "checkbox"}
                  name={"bound-" + a}
                  checked={r.choices!.includes(v)}
                  onChange={(e) => {
                    const choices =
                      r.type === "wajib_tepat"
                        ? [v]
                        : e.target.checked
                          ? [...r.choices!, v]
                          : r.choices!.filter((x) => x !== v);
                    if (!choices.length) return;
                    update({
                      ...r,
                      choices,
                      ideal: choices.includes(r.ideal) ? r.ideal : choices[0],
                    });
                  }}
                />
                {v}
              </label>
            ))}
          </div>
        ) : (
          <>
            <label>
              Minimum
              <input
                required
                type="number"
                value={r.min ?? ""}
                max={r.max}
                onChange={(e) =>
                  update({
                    ...r,
                    min: Number(e.target.value),
                    ideal: Math.max(Number(r.ideal), Number(e.target.value)),
                  })
                }
              />
            </label>
            <label>
              Maksimum
              <input
                required
                type="number"
                value={r.max ?? ""}
                min={r.min}
                onChange={(e) =>
                  update({
                    ...r,
                    max: Number(e.target.value),
                    ideal: Math.min(Number(r.ideal), Number(e.target.value)),
                  })
                }
              />
            </label>
          </>
        )}
        <label>
          Bobot kepentingan
          <input
            required
            type="number"
            min="0"
            step="0.1"
            value={r.weight}
            onChange={(e) => update({ ...r, weight: Number(e.target.value) })}
          />
        </label>
      </div>
    </fieldset>
  );
}
