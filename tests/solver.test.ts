import { describe, it, expect } from "vitest";
import { buyers, producer, scenario } from "../src/domain/seed";
import { defaultConfig as c } from "../src/domain/config";
import {
  accepts,
  intersection,
  solveGroup,
  solvePartition,
  tierPrice,
  reviseAfterRejection,
  majority,
} from "../src/solver";
import { attributes, Bound, Value } from "../src/domain/model";
describe("IRISPEK invariants", () => {
  it("irisan rentang", () =>
    expect(intersection(buyers.slice(0, 4), producer).values.panjang).toEqual([
      16, 18, 20,
    ]));
  it("irisan pilihan", () =>
    expect(intersection(buyers.slice(0, 4), producer).values.bahan).toEqual([
      "kraft",
    ]));
  it("konflik dan pembeli penyebab", () => {
    const s = scenario("S2"),
      r = solveGroup(s.buyers, producer, c);
    expect(r.plan).toBeUndefined();
    expect(r.issues[0].attribute).toBe("bahan");
    expect(r.issues[0].buyers).toContain("b4");
  });
  it("tingkat harga", () => {
    expect(tierPrice(999, producer)).toBe(1800);
    expect(tierPrice(1000, producer)).toBe(1450);
    expect(tierPrice(4000, producer)).toBe(1050);
  });
  it("MOQ dan konservasi stok", () => {
    const p = solveGroup([buyers[0]], producer, c).plan!;
    expect(p.quantity).toBe(1000);
    expect(p.allocations[0].excess).toBe(750);
    expect(p.effective).toBeGreaterThan(p.procurement);
  });
  it("S1 hemat untuk setiap anggota", () => {
    const p = solveGroup(scenario("S1").buyers, producer, c).plan!;
    expect(p.allocations.every((a) => a.saving > 0)).toBe(true);
    expect(p.allocations.reduce((s, a) => s + a.units, 0)).toBe(p.quantity);
  });
  it("S3 koordinasi ditolak", () => {
    const s = scenario("S3");
    expect(solveGroup(s.buyers, producer, s.config).issues[0].attribute).toBe(
      "biaya",
    );
    expect(
      solvePartition(s.buyers, producer, s.config).groups.every(
        (g) => g.ids.length === 1,
      ),
    ).toBe(true);
  });
  it("S5 rasionalitas individual", () => {
    const s = scenario("S5");
    expect(
      solveGroup(s.buyers, producer, s.config).issues.some((i) =>
        i.buyers.includes("b1"),
      ),
    ).toBe(true);
    expect(
      solvePartition(s.buyers, producer, s.config).groups.find((g) =>
        g.ids.includes("b1"),
      )?.ids,
    ).toEqual(["b1"]);
  });
  it("S4 revisi membutuhkan persetujuan dan menghitung ulang", () => {
    const b = { ...buyers[3].bounds.bahan, choices: ["ivory"], ideal: "ivory" };
    expect(() =>
      reviseAfterRejection(buyers, "b4", "bahan", b, false),
    ).toThrow();
    const revised = reviseAfterRejection(
      buyers.slice(0, 4),
      "b4",
      "bahan",
      b,
      true,
    );
    expect(solveGroup(revised, producer, c).plan).toBeUndefined();
    expect(solvePartition(revised, producer, c).groups.length).toBe(2);
  });
  it("tanpa kelompok layak", () => {
    const b = structuredClone(buyers[0]);
    b.bounds.bahan.choices = ["plastik"];
    expect(solvePartition([b], producer, c).unserved).toHaveLength(1);
  });
  it("baseline sendiri dan mayoritas memakai populasi sama", () => {
    const r = solvePartition(buyers, producer, c),
      solo = buyers.reduce(
        (s, b) => s + solveGroup([b], producer, c).plan!.effective,
        0,
      );
    expect(r.cost).toBeLessThan(solo);
    expect(majority(buyers, producer, c).excluded.length).toBeGreaterThan(0);
    expect(r.cost).toBeLessThan(majority(buyers, producer, c).total);
  });
  it("S6 dua kelompok lebih murah daripada satu spesifikasi premium bersama", () => {
    const s = scenario("S6"),
      r = solvePartition(s.buyers, producer, s.config);
    expect(r.groups).toHaveLength(2);
    expect(intersection(s.buyers, producer).values.bahan).toEqual(["premium"]);
    expect(r.cost).toBeLessThan(majority(s.buyers, producer, s.config).total);
  });
  it("tenggat ditolak", () =>
    expect(
      solveGroup([{ ...buyers[0], deadline: "2026-10-19" }], producer, c)
        .issues[0].attribute,
    ).toBe("tenggat"));
  it("properti acak deterministik: semua keluaran memenuhi setiap batas", () => {
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let t = 0; t < 100; t++) {
      const bs = structuredClone(buyers.slice(0, 4));
      bs.forEach((b) => {
        b.bounds.panjang.min = 16 + Math.floor(rand() * 5) * 2;
        b.quantity = 50 + Math.floor(rand() * 900);
      });
      const r = solvePartition(bs, producer, c);
      for (const p of r.groups)
        for (const id of p.ids) {
          const b = bs.find((b) => b.id === id)!;
          expect(attributes.every((a) => accepts(b.bounds[a], p.spec[a]))).toBe(
            true,
          );
          expect(
            p.allocations.find((a) => a.buyerId === id)!.saving,
          ).toBeGreaterThanOrEqual(-0.00001);
        }
    }
  });
  it("tujuan ideal tetap memakai baseline sendiri termurah", () => {
    const s = scenario("S6");
    s.buyers.forEach((b) => (b.bounds.bahan.ideal = "premium"));
    const c = { ...s.config, objective: "ideal" as const };
    const r = solvePartition(s.buyers, producer, c);
    for (const p of r.groups)
      for (const a of p.allocations) {
        expect(a.solo).toBe(
          solveGroup([s.buyers.find((b) => b.id === a.buyerId)!], producer, {
            ...c,
            objective: "cost",
          }).plan!.effective,
        );
        expect(a.effective).toBeLessThanOrEqual(a.solo + 1e-7);
      }
  });
});

describe("kasus tepi irisan dan kelompok", () => {
  const range = (min: number, max: number): Bound => ({
    type: "wajib_rentang",
    min,
    max,
    ideal: min,
    weight: 1,
  });
  const pair = () => structuredClone(buyers.slice(0, 2));

  it("rentang terpisah tidak punya irisan dan partisi memisahkan anggota", () => {
    const bs = pair();
    bs[0].bounds.panjang = range(16, 18);
    bs[1].bounds.panjang = range(20, 24);
    const { values, issues } = intersection(bs, producer);
    expect(values.panjang).toEqual([]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      attribute: "panjang",
      buyers: ["b1", "b2"],
    });
    expect(solveGroup(bs, producer, c).plan).toBeUndefined();
    expect(solvePartition(bs, producer, c).groups.map((g) => g.ids)).toEqual([
      ["b1"],
      ["b2"],
    ]);
  });
  it("interval beririsan tetapi tidak memuat nilai katalog tetap ditolak", () => {
    const bs = pair();
    bs[0].bounds.panjang = range(16, 19.5);
    bs[1].bounds.panjang = range(18.5, 24);
    expect(intersection(bs, producer).values.panjang).toEqual([]);
    expect(solveGroup(bs, producer, c).issues[0].attribute).toBe("panjang");
  });
  it("rentang yang bersentuhan di satu nilai menghasilkan nilai itu", () => {
    const bs = pair();
    bs[0].bounds.panjang = range(16, 20);
    bs[1].bounds.panjang = range(20, 24);
    expect(intersection(bs, producer).values.panjang).toEqual([20]);
    expect(solveGroup(bs, producer, c).plan!.spec.panjang).toBe(20);
  });
  it("spesifikasi bertentangan melaporkan setiap atribut yang konflik", () => {
    const bs = pair();
    bs[0].bounds.lebar = range(10, 12);
    bs[1].bounds.lebar = range(14, 16);
    bs[1].bounds.bahan = {
      type: "wajib_tepat",
      choices: ["ivory"],
      ideal: "ivory",
      weight: 1,
    };
    expect(solveGroup(bs, producer, c).issues.map((i) => i.attribute)).toEqual([
      "lebar",
      "bahan",
    ]);
  });
  it("satu anggota memakai batasnya sendiri tanpa biaya kelompok", () => {
    const b = buyers[0];
    expect(intersection([b], producer)).toEqual({
      values: {
        panjang: [16, 18, 20],
        lebar: [10, 12, 14],
        bahan: ["kraft"],
        warna: [1, 2],
      },
      issues: [],
    });
    const plan = solveGroup([b], producer, c).plan!;
    expect(plan).toMatchObject({ ids: ["b1"], coordination: 0, platform: 0 });
    expect(plan.allocations[0].saving).toBe(0);
  });
  it.each([
    [1499, 1500, 1],
    [1500, 1500, 0],
    [1501, 1501, 0],
  ])("batas MOQ: kebutuhan %i diproduksi %i", (demand, quantity, excess) => {
    const bs = pair();
    bs[0].quantity = 400;
    bs[1].quantity = demand - 400;
    // 1500 is not a price tier, so only the MOQ can raise the quantity.
    const plan = solveGroup(bs, { ...producer, moq: 1500 }, c).plan!;
    expect(plan.quantity).toBe(quantity);
    expect(plan.unitPrice).toBe(1450);
    expect(plan.allocations.reduce((n, a) => n + a.excess, 0)).toBe(excess);
  });
  it("properti: irisan memuat tepat nilai katalog yang diterima setiap anggota", () => {
    let seed = 7;
    const int = (n: number) => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * n);
    };
    // Independent of accepts(), so a bug there cannot hide itself.
    const allowed = (b: Bound, v: Value) =>
      b.choices
        ? b.choices.includes(v)
        : Number(v) >= b.min! && Number(v) <= b.max!;
    let empty = 0,
      grouped = 0;
    for (let t = 0; t < 1000; t++) {
      const bs = structuredClone(buyers.slice(0, 1 + int(4)));
      for (const b of bs)
        for (const a of attributes) {
          const catalog = producer.catalog[a],
            i = int(catalog.length),
            j = i + int(catalog.length - i);
          b.bounds[a] =
            a !== "bahan" && int(2)
              ? range(Number(catalog[i]), Number(catalog[j]))
              : {
                  type: "fleksibel_pilihan",
                  choices: catalog.slice(i, j + 1),
                  ideal: catalog[i],
                  weight: 1,
                };
        }
      const { values, issues } = intersection(bs, producer);
      for (const a of attributes)
        expect(values[a]).toEqual(
          producer.catalog[a].filter(
            (v) => !bs.some((b) => !allowed(b.bounds[a], v)),
          ),
        );
      const { plan } = solveGroup(bs, producer, c);
      if (issues.length) {
        empty++;
        expect(plan).toBeUndefined();
      } else if (plan) {
        if (bs.length > 1) grouped++;
        for (const b of bs)
          for (const a of attributes)
            expect(allowed(b.bounds[a], plan.spec[a])).toBe(true);
      }
    }
    // Guard against a vacuous run: both outcomes must actually occur.
    expect(empty).toBeGreaterThan(50);
    expect(grouped).toBeGreaterThan(20);
  });
});
