import { useMemo } from "react";
import { Buyer, Config, Plan } from "@/domain/model";
import { producer } from "@/domain/seed";
import { intersection, majority, solveGroup, solvePartition } from "@/solver";
// Derived values only; the state lives in useProcurement.
export function useSolverResults(
  buyers: Buyer[],
  config: Config,
  selected: string[],
) {
  const solution = useMemo(
    () => solvePartition(buyers, producer, config),
    [buyers, config],
  );
  const solo = useMemo(
    () =>
      buyers
        .map((b) => solveGroup([b], producer, config).plan)
        .filter((p): p is Plan => !!p),
    [buyers, config],
  );
  const baseline = solo.reduce((s, p) => s + p.effective, 0),
    totalStock = solution.groups
      .flatMap((p) => p.allocations)
      .reduce((s, a) => s + a.excess, 0),
    soloStock = solo
      .flatMap((p) => p.allocations)
      .reduce((s, a) => s + a.excess, 0);
  const { manual, overlap } = useMemo(() => {
      const chosen = buyers.filter((b) => selected.includes(b.id));
      return {
        manual: solveGroup(chosen, producer, config),
        overlap: chosen.length
          ? intersection(chosen, producer)
          : {
              values: { panjang: [], lebar: [], bahan: [], warna: [] },
              issues: [],
            },
      };
    }, [buyers, selected, config]),
    major = useMemo(() => majority(buyers, producer, config), [buyers, config]);
  return {
    solution,
    solo,
    baseline,
    totalStock,
    soloStock,
    manual,
    overlap,
    major,
    serving: buyers.length - solution.unserved.length,
  };
}
