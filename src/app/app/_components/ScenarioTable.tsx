import { useMemo } from "react";
import { producer, scenario, scenarios } from "@/domain/seed";
import {
  solveGroup,
  solvePartition,
  majority,
  reviseAfterRejection,
} from "@/solver";
import { money } from "./format";
export function ScenarioTable() {
  const rows = useMemo(
    () =>
      scenarios
        .filter((s) => s[0] !== "S0")
        .map(([id, title]) => {
          const s = scenario(id);
          if (id === "S4")
            s.buyers = reviseAfterRejection(
              s.buyers,
              "b4",
              "bahan",
              {
                type: "wajib_tepat",
                choices: ["ivory"],
                ideal: "ivory",
                weight: 2,
              },
              true,
            );
          const r = solvePartition(s.buyers, producer, s.config);
          return {
            id,
            title,
            total: r.cost,
            solo: s.buyers.reduce(
              (n, b) =>
                n + (solveGroup([b], producer, s.config).plan?.effective ?? 0),
              0,
            ),
            major: majority(s.buyers, producer, s.config).total,
            groups: r.groups.filter((p) => p.ids.length > 1).length,
          };
        }),
    [],
  );
  return (
    <div
      className="table-wrap"
      role="region"
      tabIndex={0}
      aria-label="Hasil seluruh skenario"
    >
      <table>
        <thead>
          <tr>
            <th>Skenario</th>
            <th>Sendiri</th>
            <th>Mayoritas</th>
            <th>IRISPEK</th>
            <th>Kelompok bersama</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <b>{r.id}</b> {r.title}
              </td>
              <td>{money(r.solo)}</td>
              <td>{money(r.major)}</td>
              <td>{money(r.total)}</td>
              <td>{r.groups}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
