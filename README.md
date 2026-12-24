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
| `npm test`                        | Tes pembersihan data dan form usulan    |
| `npm run fetch-cafes -- surabaya` | Ambil data kafe terbaru                 |

## Memperbarui data

```sh
npm run fetch-cafes -- surabaya
```

Hasilnya disimpan di `src/data/cafes/jawa-timur/surabaya.json`. Cek perubahannya dengan `git diff` sebelum commit.

Data kafe berasal dari [Surabaya Cafe API](https://surabaya-cafe-api.vercel.app/). Kecamatan dihitung dari koordinat dan batas wilayah OpenStreetMap. Semua tempat dari API ditampilkan, termasuk yang bukan kafe. Yang dilewati hanya tempat yang tutup permanen, belum terverifikasi, atau dobel (nama sama dalam jarak 50 meter). Pembagian area dan kecamatan diatur di `src/data/cities.ts`.

- Kafe tanpa alamat diberi perkiraan dari jalan terdekat, ditulis dengan awalan "Dekat".
- Kalau link di API mengarah ke tempat lain, koordinat dan statusnya ikut salah. Untuk entri itu `gmaps` dikosongkan, kecamatan diambil dari alamat, dan tombol Gmaps mencari berdasarkan nama dan alamat.
- Tempat yang tutup sementara diberi keterangan "Tutup sementara" di `jam`.
- Tempat di luar batas kota diberi kecamatan "Luar Surabaya" dan hanya muncul di tab Semua.

Saat data diperbarui:

- Kafe yang `id`-nya sudah ada di file lama tidak diubah, jadi editan manual aman. Akibatnya, perubahan nama, alamat, jam, atau harga di sumber data juga tidak ikut masuk. Untuk mengambil versi terbaru satu kafe, hapus entrinya lalu jalankan script lagi.
- Kafe yang sudah tidak ada di sumber data dihapus dari file, dan namanya ditampilkan sebagai peringatan. Tempat dari kontributor (`id` berawalan `usulan/`) tetap dipertahankan.
- Kalau API atau Overpass gagal setelah 3 kali coba ulang, script berhenti dan file lama tidak berubah. Server publik Overpass sering penuh, jadi coba lagi beberapa menit kemudian.

Yang bisa diedit manual di file JSON:

- `nama`, `alamat`, `kategori`: teks yang tampil di kartu. `kategori` juga menentukan gambarnya: biji kopi, cangkir, atau piring (aturannya di `src/data/jenis.ts`). `alamat` yang kosong diisi perkiraan saat script dijalankan. `jam` dan `harga` tersimpan di data, tapi tidak ditampilkan.
- `gmaps`: isi dengan link Google Maps yang tepat. Kalau kosong, tombol Gmaps mencari berdasarkan nama dan alamat.
- `verified`: ubah ke `false` untuk menyembunyikan tempat yang tutup atau bukan kafe. Jangan hapus entrinya, karena akan muncul lagi saat data diperbarui.

## Usulan dari pengunjung

Pengunjung bisa menambah tempat atau mengusulkan perubahan lewat form di web. Usulan masuk ke menu **Forms** di Netlify dan tidak langsung tampil. Cek juga tab spam, karena usulan yang asli bisa ikut tersaring.

Kalau usulannya benar, ubah `src/data/cafes/jawa-timur/surabaya.json`, jalankan `npm test`, lalu deploy ulang.

- **Usulkan perubahan**: cari entrinya dengan `id` di usulan, lalu ubah kolom yang disebut di `diubah`. Kalau `tutup` berisi `ya` dan memang benar, ubah `verified` ke `false`.
- **Tambah tempat**: salin bentuk entri lain, lalu isi `id` dengan awalan `usulan/`, misalnya `usulan/kopi-pojok`. Tanpa awalan itu, entrinya terhapus saat data diperbarui. Isi `lat` dan `lng` dari Google Maps (klik kanan di lokasinya), `verified` dengan `true`, serta `jam` dan `harga` dengan teks kosong.
- Jangan salin isi `pengirim` ke file JSON, karena file itu bisa dibaca publik.

Kolom form ada di `src/components/FormUsulan.vue` dan `public/__forms.html`. Nama kolom di keduanya harus sama, karena Netlify hanya membaca file yang kedua.

## Deploy

Hubungkan repo ini ke Netlify lewat **Add new project > Import an existing project**. Perintah build, folder hasil, versi Node, dan header sudah diatur di `netlify.toml`, jadi pengaturannya tidak perlu diisi. Setiap push ke `main` akan dites, dibuild, lalu dideploy. Kalau ada tes yang gagal, web yang lama tetap tampil.

Alamat asing dibalas halaman 404. Pengalihan alamat lama diatur di `public/_redirects`.

### SEO

- Judul, deskripsi, dan teks pratinjau link ada di `index.html`. Gambar pratinjaunya `public/og.png` (1200 x 630).
- Canonical, `robots.txt`, `sitemap.xml`, dan data terstruktur dibuat oleh `seo.ts` saat build. Alamatnya diambil dari domain utama di Netlify, jadi deploy ulang setelah mengganti domain. Di komputer lokal, bagian ini dilewati karena alamatnya belum ada.
- `seo.ts` juga menaruh semua tempat langsung di HTML (bagian "Semua tempat ngopi" di atas footer), lengkap dengan data terstruktur [schema.org](https://schema.org/CafeOrCoffeeShop) berisi nama, alamat, dan koordinat. Isinya ikut berubah setiap kali data diubah dan dibuild ulang.
- Setelah web online, daftarkan `sitemap.xml` di [Google Search Console](https://search.google.com/search-console).

### Form usulan

Supaya form usulan berfungsi, buka menu **Forms** di Netlify, pilih **Enable form detection**, lalu deploy ulang. Form tidak bisa mengirim di komputer lokal.

## Sumber data

- Data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), lisensi ODbL.
- Daftar kafe Surabaya: [Surabaya Cafe API](https://github.com/Reyhandhani/surabaya-cafe-api) oleh Reyhandhani. Link, jam, dan harga di dalamnya kemungkinan berasal dari Google Maps dan tunduk pada ketentuan Google.
