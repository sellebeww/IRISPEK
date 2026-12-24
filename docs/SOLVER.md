# Solver IRISPEK

Kode: [`src/solver/index.ts`](../src/solver/index.ts). Ringkasan proyek ada di [README](../README.md).

## Desain solver

`solveGroup(buyers, producer, config)` mengembalikan `{plan, issues}`. `solvePartition` dapat diganti implementasinya tanpa mengubah fungsi irisan/alokasi. `intersection` menghitung nilai katalog yang memenuhi **semua** batas anggota. Untuk rentang, ini ekuivalen dengan irisan interval `[max(min), min(max)]` yang dipotong katalog diskret. Untuk pilihan, ini irisan himpunan dan katalog. Bila kosong, laporan menyebut atribut dan seluruh anggota yang membatasi nilai katalog, bukan menuduh seorang pembeli sebagai penyebab tunggal. Laporan ini bukan minimal unsatisfiable core.

Semua tipe batas, termasuk fleksibel, merupakan batas penerimaan. Fleksibel berarti beberapa nilai diterima; preferensi ideal boleh berbeda dari hasil, tetapi batas penerimaannya tidak boleh dilanggar. `wajib_tepat` memakai satu pilihan; rentang inklusif. Kandidat spesifikasi dibentuk dari Cartesian product irisan. Tujuan default biaya minimum; harga dipengaruhi volume dan tambahan bahan premium; beberapa spesifikasi memiliki biaya sama dan dipilih menurut urutan katalog. Opsi deviasi memilih penyimpangan ideal tertimbang minimum di antara kandidat yang lolos rasionalitas individual. Baseline sendiri selalu memakai biaya minimum, juga ketika tujuan kelompok adalah deviasi. Perubahan tujuan tidak melemahkan pemeriksaan batas/biaya individual.

Solver memeriksa seluruh subset (maksimum 1.023 pada 10 pembeli), memangkas konflik katalog, tenggat, dan biaya individual, kemudian memakai dynamic programming bitmask untuk mencari partisi dengan total biaya efektif minimum. Subset dalam recurrence selalu memuat anggota pertama tersisa agar partisi tidak dievaluasi berulang urutannya. Kompleksitas partisi O(3^n), dengan enumerasi kandidat spesifikasi tambahan; sesuai skala 10, tidak cocok untuk ratusan pembeli. Singleton adalah opsi pesan sendiri. Pembeli yang bahkan tidak dapat memesan sendiri ditandai tidak terlayani; pembeli singleton tetap terlayani tetapi tidak mendapat kelompok bersama.

Tenggat dicek terhadap tanggal simulasi + lead time dalam UTC. Kalender libur, kapasitas produksi, dan variasi lead time belum dimodelkan. Mengubah tanggal awal tersedia di panel parameter.

## Harga, alokasi, dan rasionalitas individual

1. Kandidat jumlah produksi = maksimum(MOQ, total kebutuhan) **dan setiap ambang harga di atasnya**. Solver memilih kandidat dengan biaya efektif terbaik, termasuk penalti tambahan stok. Misalnya kebutuhan sendiri 1.900 unit dapat lebih murah jika memesan 2.000, tetapi tidak ketika risiko stok terlalu tinggi. Baseline sendiri dan mode mayoritas memakai kebijakan jumlah yang sama. Tingkat harga memakai **jumlah produksi**, bukan hanya kebutuhan. Bahan premium menambahkan Rp1.800/unit (`materialSurcharge` pada produsen).
2. Unit produksi dialokasikan proporsional kebutuhan, dibulatkan ke bawah, lalu sisa unit dibagikan dengan metode largest remainder. Total unit selalu konservatif; tidak ada stok pecahan.
3. Pembeli membayar unit alokasinya × harga satuan. Setup, platform, dan koordinasi dibagi menurut proporsi kebutuhan. Cetak desain dibebankan per pembeli; kirim per pembeli sesuai zona. Tidak diasumsikan ada diskon pengiriman gabungan.
4. Koordinasi = biaya waktu admin per kelompok + biaya komunikasi per anggota. Singleton tidak memiliki koordinasi/platform kelompok.
5. Penalti stok = unit berlebih × harga satuan × `stockRate`. Ini biaya tambahan simpan/risiko kedaluwarsa, **bukan** biaya pembelian stok kedua kalinya.
6. Biaya efektif = pengadaan + penalti stok. Biaya per unit efektif dibagi kebutuhan asli pembeli, bukan jumlah yang dipaksa dibeli akibat MOQ.
7. Setiap calon kelompok ditolak bila biaya efektif seorang anggota lebih besar daripada biaya sendiri terbaik atau tidak mencapai `minimumSaving`. Anggota tersebut dapat kembali terpilih di kelompok lain atau singleton. Default ambang 0 mengizinkan biaya sama sesuai syarat `<=`; setel ambang positif, misalnya Rp1, untuk penghematan ketat per anggota. Tidak ada subsidi silang.

Perhitungan internal mempertahankan pecahan Rupiah; UI membulatkan hanya untuk tampilan sehingga penjumlahan angka tampilan dapat berselisih beberapa Rupiah. Tidak ada pembulatan pembayaran karena ini simulasi.

Skor deviasi numerik = selisih absolut terhadap ideal / maksimum(1, lebar rentang), dikalikan bobot atribut. Atribut kategori/pilihan bernilai 0 bila ideal terpenuhi dan 1 bila berbeda (untuk pilihan numerik tanpa rentang, selisih dinormalisasi 1). Bobot global dipakai pada tujuan ideal. Deviasi tidak dapat membeli pelanggaran batas.
