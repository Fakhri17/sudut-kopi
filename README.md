# Sudut Kopi

> Temukan sudut ngopi favoritmu.

Daftar kafe dan kedai kopi di Surabaya, lengkap dengan link Google Maps. Dibuat dengan Vue 3, TypeScript, Vue Router, dan Vite, tanpa backend.

## Aturan project

- Web ini **khusus Surabaya**. Halaman utama (`/`) langsung menampilkan daftar kafe Surabaya, tanpa pilihan provinsi atau kota.
- Pengembangan dikerjakan di branch `main`.

## Menjalankan project

Butuh Node.js `^22.18.0` atau `>=24.12.0`.

```sh
npm install
npm run dev
```

| Perintah                          | Kegunaan                                |
| --------------------------------- | --------------------------------------- |
| `npm run dev`                     | Server development                      |
| `npm run build`                   | Type-check dan build produksi ke `dist` |
| `npm run type-check`              | Cek tipe TypeScript                     |
| `npm run lint`                    | Oxlint dan ESLint                       |
| `npm test`                        | Tes logika pembersihan data             |
| `npm run fetch-cafes -- surabaya` | Ambil data kafe terbaru                 |

## Memperbarui data

```sh
npm run fetch-cafes -- surabaya
```

Hasilnya disimpan di `src/data/cafes/jawa-timur/surabaya.json`. Cek perubahannya dengan `git diff` sebelum commit.

Data kafe berasal dari [Surabaya Cafe API](https://surabaya-cafe-api.vercel.app/). Kecamatan dihitung dari koordinat dan batas wilayah OpenStreetMap. Dari API, script hanya mengambil tempat yang sedang beroperasi dan yang kategori atau namanya menunjukkan kafe atau kopi. Entri yang link-nya mengarah ke tempat lain dibuang. Pembagian area dan kecamatan diatur di `src/data/cities.ts`.

Kafe tanpa alamat diberi perkiraan dari jalan terdekat, ditulis dengan awalan "Dekat".

- Kafe yang `id`-nya sudah ada di file lama tidak diubah, jadi editan manual aman. Akibatnya, perubahan nama, alamat, jam, atau harga di sumber data juga tidak ikut masuk. Untuk mengambil versi terbaru satu kafe, hapus entrinya lalu jalankan script lagi.
- Kafe yang sudah tidak ada di sumber data dihapus dari file, dan namanya ditampilkan sebagai peringatan.
- Kalau API atau Overpass gagal setelah 3 kali coba ulang, script berhenti dan file lama tidak berubah. Server publik Overpass sering penuh, jadi coba lagi beberapa menit kemudian.

Yang bisa diedit manual di file JSON:

- `alamat`, `jam`, `harga`, `kategori`: teks yang tampil di kartu. `jam`, `harga`, dan `kategori` yang kosong tidak ditampilkan. `alamat` yang kosong diisi perkiraan saat script dijalankan.
- `gmaps`: isi dengan link Google Maps yang tepat. Kalau kosong, tombol memakai link pencarian.
- `verified`: ubah ke `false` untuk menyembunyikan tempat yang tutup atau bukan kafe. Jangan hapus entrinya, karena akan muncul lagi saat data diperbarui.

## Deploy

Jalankan `npm run build`, lalu deploy folder `dist`. File `public/_redirects` sudah mengatur routing untuk Netlify.

## Sumber data

- Data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), lisensi ODbL.
- Daftar kafe Surabaya: [Surabaya Cafe API](https://github.com/Reyhandhani/surabaya-cafe-api) oleh Reyhandhani. Link, jam, dan harga di dalamnya kemungkinan berasal dari Google Maps dan tunduk pada ketentuan Google.
