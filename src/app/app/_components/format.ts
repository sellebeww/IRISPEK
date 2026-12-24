import { Attribute } from "@/domain/model";
export const money = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
export const num = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n);
export const day = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(iso));
export const labels: Record<Attribute, string> = {
  panjang: "Panjang (cm)",
  lebar: "Lebar (cm)",
  bahan: "Bahan",
  warna: "Warna cetak",
};
export const tabs = [
  "Ringkasan",
  "Pembeli & kebutuhan",
  "Pembentukan kelompok",
  "Penawaran & sampel",
  "Evaluasi",
];
