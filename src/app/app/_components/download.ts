import { Buyer } from "@/domain/model";
import type { solvePartition } from "@/solver";
export function download(
  text: string,
  name: string,
  type = "application/json",
) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportCosts(
  solution: ReturnType<typeof solvePartition>,
  buyers: Buyer[],
  active: string,
) {
  const rows = [
    [
      "Pembeli",
      "Kelompok",
      "Kebutuhan",
      "Alokasi unit",
      "Stok lebih",
      "Biaya efektif Rp",
      "Pesan sendiri Rp",
      "Hemat Rp",
      "Deviasi",
    ],
    ...solution.groups.flatMap((p, i) =>
      p.allocations.map((a) => [
        buyers.find((b) => b.id === a.buyerId)!.name,
        i + 1,
        buyers.find((b) => b.id === a.buyerId)!.quantity,
        a.units,
        a.excess,
        a.effective,
        a.solo,
        a.saving,
        a.deviation,
      ]),
    ),
  ];
  download(
    "\uFEFF" +
      rows
        .map((row) =>
          row
            .map(
              (v) =>
                '"' +
                String(v)
                  .replace(/^[=+@-]/, "'$&")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(";"),
        )
        .join("\r\n"),
    "irispek-biaya-" + active + ".csv",
    "text/csv;charset=utf-8",
  );
}
