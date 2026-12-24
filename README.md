# Sudut Kopi

> Temukan sudut ngopi favoritmu.

Daftar kafe dan kedai kopi di Surabaya, lengkap dengan link Google Maps. Dibuat dengan Vue 3, TypeScript, Vue Router, dan Vite, tanpa backend.

## Menjalankan project

Butuh Node.js `^22.18.0` atau `>=24.12.0`.

```sh
npm install
npm run dev
```

| Perintah                        | Kegunaan                                |
| ------------------------------- | --------------------------------------- |
| `npm run dev`                   | Server development                      |
| `npm run build`                 | Type-check dan build produksi ke `dist` |
| `npm run type-check`            | Cek tipe TypeScript                     |
| `npm run lint`                  | Oxlint dan ESLint                       |
| `npm test`                      | Tes logika pembersihan data             |
| `npm run fetch-cafes -- <kota>` | Ambil data kafe terbaru                 |

## Memperbarui data

```sh
npm run fetch-cafes -- surabaya
```

Hasilnya disimpan di `src/data/cafes/<provinsi>/<kota>.json`. Cek perubahannya dengan `git diff` sebelum commit.

Data kafe Surabaya berasal dari [Surabaya Cafe API](https://surabaya-cafe-api.vercel.app/) (diatur lewat `apiKafe` di `src/data/cities.ts`), dan kota lain dari OpenStreetMap. Kecamatan selalu dihitung dari koordinat dan batas wilayah OpenStreetMap. Dari API, script hanya mengambil tempat yang sedang beroperasi dan yang kategori atau namanya menunjukkan kafe atau kopi. Entri yang link-nya mengarah ke tempat lain dibuang. Kafe tanpa alamat diberi perkiraan dari jalan terdekat, ditulis dengan awalan "Dekat".

- Kafe yang `id`-nya sudah ada di file lama tidak diubah, jadi editan manual aman. Akibatnya, perubahan nama atau alamat di sumber data juga tidak ikut masuk. Untuk mengambil versi terbaru satu kafe, hapus entrinya lalu jalankan script lagi.
- Kafe yang sudah tidak ada di sumber data dihapus dari file, dan namanya ditampilkan sebagai peringatan.
- Kalau API atau Overpass gagal setelah 3 kali coba ulang, script berhenti dan file lama tidak berubah. Server publik Overpass sering penuh, jadi coba lagi beberapa menit kemudian.

Yang bisa diedit manual di file JSON:

- `gmaps`: isi dengan link Google Maps yang tepat. Kalau kosong, tombol memakai link pencarian.
- `verified`: ubah ke `false` untuk menyembunyikan tempat yang tutup atau bukan kafe. Jangan hapus entrinya, karena akan muncul lagi saat data diperbarui.

## Menambah kota baru

1. Cari batas kota di [OpenStreetMap](https://www.openstreetmap.org), lalu catat nilai tag `name` dan `admin_level`-nya. Kota dan kabupaten umumnya `5`, kecamatan umumnya `6`.
2. Tambahkan kota di `src/data/cities.ts`:

   ```ts
   {
     provinsi: 'jawa-barat',
     namaProvinsi: 'Jawa Barat',
     slug: 'bandung',
     nama: 'Bandung',
     osm: { nama: 'Bandung', adminLevel: 5, adminLevelKecamatan: 6 },
   },
   ```

   `slug` harus unik di semua provinsi. Nilai `osm.nama` harus sama persis dengan di OSM.

3. Opsional: isi `area` seperti pada Surabaya untuk menampilkan tab area. Tanpa `area`, kota ditampilkan per kecamatan saja.
4. Jalankan `npm run fetch-cafes -- bandung`. Kalau muncul peringatan nama kecamatan, samakan ejaannya di `area` dengan ejaan OSM.

Halaman kota langsung tersedia di `/jawa-barat/bandung`. Selama hanya ada satu kota, beranda langsung membuka kota itu. Halaman pilih provinsi dan kota muncul otomatis begitu ada kota kedua.

## Deploy

Jalankan `npm run build`, lalu deploy folder `dist`. File `public/_redirects` sudah mengatur routing untuk Netlify.

## Sumber data

- Data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), lisensi ODbL.
- Daftar kafe Surabaya: [Surabaya Cafe API](https://github.com/Reyhandhani/surabaya-cafe-api) oleh Reyhandhani. Link Google Maps di dalamnya tunduk pada ketentuan Google.
