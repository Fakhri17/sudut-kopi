import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { setTimeout as jeda } from 'node:timers/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { booleanPointInPolygon } from '@turf/boolean-point-in-polygon'
import osmtogeojson from 'osmtogeojson'

import { cities } from '../src/data/cities.ts'

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'
const USER_AGENT = 'osm-cafe-fetcher/1.0'
const MAKS_COBA_ULANG = 3
const JARAK_DUPLIKAT_METER = 50
const JARAK_JALAN_METER = 100
const LUAR_KOTA = 'Luar Surabaya'
const AWALAN_USULAN = 'usulan/'

async function ambil(label, minta) {
  for (let percobaan = 0; ; percobaan++) {
    try {
      const daftar = await minta()
      if (!daftar?.length) throw new Error('hasil kosong')
      return daftar
    } catch (error) {
      if (percobaan === MAKS_COBA_ULANG) {
        throw new Error(`Gagal mengambil ${label}: ${error.message}`, { cause: error })
      }
      const detik = 10 * 2 ** percobaan
      console.warn(`${label}: ${error.message}. Coba ulang dalam ${detik} detik...`)
      await jeda(detik * 1000)
    }
  }
}

async function mintaJson(url, opsi) {
  const respons = await fetch(url, {
    ...opsi,
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(150_000),
  })
  if (!respons.ok) throw new Error(`HTTP ${respons.status}`)
  return respons.json()
}

async function mintaOverpass(query) {
  const data = await mintaJson(OVERPASS_URL, {
    method: 'POST',
    body: new URLSearchParams({ data: query }),
  })
  // Overpass membalas HTTP 200 dengan "remark" saat query timeout, dan datanya terpotong.
  if (data.remark) throw new Error(data.remark)
  return data.elements
}

export function susunAlamat(tags) {
  if (tags['addr:full']) return tags['addr:full'].trim()
  const nomor = tags['addr:housenumber']?.replace(/^(nomor|no)\b[.\s]*/i, '').trim()
  const jalan = tags['addr:street']?.trim()
  return [tags['addr:housename']?.trim(), jalan && nomor ? `${jalan} No. ${nomor}` : jalan]
    .filter(Boolean)
    .join(', ')
}

export function dariOverpass(elements) {
  return elements.map(({ type, id, tags, center, lat, lon }) => ({
    id: `${type}/${id}`,
    nama: tags.name.trim(),
    alamat: susunAlamat(tags),
    kategori: '',
    jam: '',
    harga: '',
    lat: center?.lat ?? lat,
    lng: center?.lon ?? lon,
    gmaps: '',
  }))
}

export function bersihkanAlamat(alamat, bukanAlamat) {
  // Sisa teks kartu Google Maps, misalnya "Nama 4,7(961) · Kafe · Jl. Jambi No.47Buka · Tutup ...".
  if (/\d,\d\(\d+\)/.test(alamat)) return alamat.match(/Jl\..*?(?=Buka|Tutup|$)/)?.[0].trim() ?? ''

  // Format Nominatim: "Nama, 5, Jalan Bawean, RW 04, ..., Indonesia".
  const nominatim = alamat.match(/(?:, (?:nomor |no\.? ?)?(\d[^,]*))?, (Jalan [^,]+),.*Indonesia$/i)
  if (nominatim) return nominatim[1] ? `${nominatim[2]} No. ${nominatim[1]}` : nominatim[2]

  const hasil = alamat
    .replace(/^[0-9A-Z]{4}\+[0-9A-Z]{2,3},?\s*/, '')
    .replace(/^\w{1,3},? (?=Jl\.)/, '')
    .replace(/Buka( 24 jam)?$/, '')
    .trim()
  return bukanAlamat.has(hasil) ? '' : hasil
}

const JAM_JELAS = /^(Buka 24 jam|(Buka|Tutup) pukul \d\d\.\d\d)$/
const STATUS_TAMPIL = ['Operational', 'Temporarily closed']

const KATA_UMUM = /^(cafe|kafe|coffee|kopi|warkop|kedai|warung|resto|eatery|the|and|surabaya)$/

// Sebagian entri API tertaut ke tempat lain, sehingga koordinat dan statusnya ikut salah.
export function tautanCocok(nama, url) {
  if (!url.startsWith('https://www.google.com/maps/place/')) return false
  const kata = (teks) =>
    teks
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  const tempat = new URL(url).pathname.split('/')[3] ?? ''
  const namaTautan = kata(decodeURIComponent(tempat.replaceAll('+', ' '))).join('')
  const khas = kata(nama).filter((item) => item.length > 2 && !KATA_UMUM.test(item))
  return khas.length
    ? khas.some((item) => namaTautan.includes(item))
    : kata(nama).join('') === namaTautan
}

export function dariApi(items) {
  const bukanAlamat = new Set([...items.map((item) => item.category), 'Toko Makanan', 'Jalan'])
  return items
    .filter((item) => item.verified && STATUS_TAMPIL.includes(item.gmaps_status))
    .map((item) => {
      const cocok = tautanCocok(item.name, item.gmaps_url)
      const jam = JAM_JELAS.test(item.opening_hours) ? item.opening_hours : ''
      return {
        id: `api/${item.id}`,
        nama: item.name.replace(/^\uFE0F/, '').trim(),
        kecamatanAlamat: cocok ? '' : (item.address.match(/, ([^,]+), Surabaya, /)?.[1] ?? ''),
        // Di sebagian entri API, alamatnya tertukar ke price_range.
        alamat:
          bersihkanAlamat(item.address, bukanAlamat) ||
          (item.price_range.includes('Jl.') ? bersihkanAlamat(item.price_range, bukanAlamat) : ''),
        kategori: item.category === 'Tidak ada ulasan' ? '' : item.category,
        jam: cocok && item.gmaps_status === 'Temporarily closed' ? 'Tutup sementara' : jam,
        harga: item.price_range.startsWith('Rp') ? item.price_range : '',
        lat: item.latitude,
        lng: item.longitude,
        gmaps: cocok ? item.gmaps_url : '',
      }
    })
}

function jarakMeter(a, b) {
  const rad = Math.PI / 180
  const x = (a.lng - b.lng) * rad * Math.cos(a.lat * rad)
  const y = (a.lat - b.lat) * rad
  return Math.hypot(x, y) * 6_371_000
}

function jarakKeRuas(titik, a, b) {
  const skala = Math.cos((titik.lat * Math.PI) / 180)
  const [ax, ay, bx, by] = [
    (a.lon - titik.lng) * skala,
    a.lat - titik.lat,
    (b.lon - titik.lng) * skala,
    b.lat - titik.lat,
  ]
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
  return ((Math.hypot(ax + t * dx, ay + t * dy) * Math.PI) / 180) * 6_371_000
}

export function perkiraanAlamat(kafe, jalan, namaKota) {
  let terdekat
  let jarakTerdekat = JARAK_JALAN_METER
  for (const { tags, geometry } of jalan) {
    for (let i = 1; i < geometry.length; i++) {
      const jarak = jarakKeRuas(kafe, geometry[i - 1], geometry[i])
      if (jarak < jarakTerdekat) {
        jarakTerdekat = jarak
        terdekat = tags.name
      }
    }
  }
  const kota = kafe.kecamatan !== LUAR_KOTA && namaKota
  return [terdekat && `Dekat ${terdekat}`, kafe.kecamatan, kota].filter(Boolean).join(', ')
}

export function olahKafe(kandidat, batas, lama) {
  const lamaById = new Map(lama.map((kafe) => [kafe.id, kafe]))
  // Tempat dari kontributor tidak ada di sumber data, jadi jangan dianggap hilang.
  const dipertahankan = lama.filter((kafe) => kafe.id.startsWith(AWALAN_USULAN))
  const baru = []
  let luarKota = 0

  for (const { id, nama, lat, lng, kecamatanAlamat, ...detail } of kandidat) {
    if (lamaById.has(id)) {
      dipertahankan.push(lamaById.get(id))
      continue
    }
    const wilayah =
      batas.find((fitur) => fitur.properties.name === kecamatanAlamat) ??
      batas.find((fitur) => booleanPointInPolygon([lng, lat], fitur))
    if (!wilayah) luarKota++
    const kecamatan = wilayah?.properties.name ?? LUAR_KOTA
    baru.push({ id, nama, kecamatan, lat, lng, ...detail, verified: true })
  }

  const hasil = [...dipertahankan]
  for (const kafe of baru) {
    const duplikat = hasil.some(
      (ada) =>
        ada.nama.toLowerCase() === kafe.nama.toLowerCase() &&
        jarakMeter(ada, kafe) <= JARAK_DUPLIKAT_METER,
    )
    if (!duplikat) hasil.push(kafe)
  }

  const idHasil = new Set(hasil.map((kafe) => kafe.id))
  return {
    kafe: hasil.sort((a, b) => a.nama.localeCompare(b.nama, 'id') || a.id.localeCompare(b.id)),
    luarKota,
    duplikat: dipertahankan.length + baru.length - hasil.length,
    hilang: lama.filter((kafe) => !idHasil.has(kafe.id)),
  }
}

async function bacaLama(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

function tampilkanRingkasan(kota, namaKecamatan, kafe) {
  const areaDari = new Map(
    (kota.area ?? []).flatMap((area) => area.kecamatan.map((nama) => [nama, area.nama])),
  )
  const hitung = (daftar, kunci) => daftar.filter((item) => item.kecamatan === kunci).length
  console.table(
    namaKecamatan
      .toSorted((a, b) => a.localeCompare(b, 'id'))
      .map((nama) => ({
        ...(kota.area && { area: areaDari.get(nama) ?? '-' }),
        kecamatan: nama,
        jumlah: hitung(kafe, nama),
      })),
  )
  if (!kota.area) return

  for (const nama of namaKecamatan) {
    if (!areaDari.has(nama)) console.warn(`PERINGATAN: "${nama}" (OSM) tidak ada di daftar area.`)
  }
  for (const nama of areaDari.keys()) {
    if (!namaKecamatan.includes(nama)) {
      console.warn(`PERINGATAN: "${nama}" (daftar area) tidak ditemukan di OSM.`)
    }
  }
}

async function main() {
  const slug = process.argv[2]
  const kota = cities.find((item) => item.slug === slug)
  if (!kota) {
    const pilihan = cities.map((item) => item.slug).join(', ')
    throw new Error(`Kota "${slug ?? ''}" tidak ada di src/data/cities.ts. Pilihan: ${pilihan}`)
  }

  const file = fileURLToPath(
    new URL(`../src/data/cafes/${kota.provinsi}/${kota.slug}.json`, import.meta.url),
  )
  const lama = await bacaLama(file)

  const { nama, adminLevel, adminLevelKecamatan } = kota.osm
  const awal = `[out:json][timeout:120];area["name"="${nama}"]["admin_level"="${adminLevel}"]->.kota;`

  console.log(`Mengambil data ${kota.nama}...`)
  const kandidat = kota.apiKafe
    ? dariApi(await ambil('data kafe', () => mintaJson(kota.apiKafe)))
    : dariOverpass(
        await ambil('data kafe', () =>
          mintaOverpass(`${awal}nwr(area.kota)["amenity"="cafe"]["name"];out center;`),
        ),
      )
  const elemenBatas = await ambil('batas kecamatan', () =>
    mintaOverpass(
      `${awal}rel(area.kota)["boundary"="administrative"]["admin_level"="${adminLevelKecamatan}"];out geom;`,
    ),
  )

  const batas = osmtogeojson({ elements: elemenBatas }, { flatProperties: true }).features.filter(
    ({ geometry, properties }) =>
      ['Polygon', 'MultiPolygon'].includes(geometry.type) &&
      properties.name &&
      properties.admin_level === String(adminLevelKecamatan),
  )
  const { kafe, luarKota, duplikat, hilang } = olahKafe(kandidat, batas, lama)
  if (!kafe.length) throw new Error('Tidak ada kafe yang tersisa setelah pembersihan.')

  const tanpaAlamat = kafe.filter((item) => !item.alamat)
  if (tanpaAlamat.length) {
    const jalan = await ambil('nama jalan', () =>
      mintaOverpass(`${awal}way(area.kota)["highway"]["name"];out tags geom;`),
    )
    for (const item of tanpaAlamat) item.alamat = perkiraanAlamat(item, jalan, kota.nama)
  }

  await mkdir(new URL('.', pathToFileURL(file)), { recursive: true })
  await writeFile(file, JSON.stringify(kafe, null, 2) + '\n')

  tampilkanRingkasan(kota, [...new Set(batas.map((fitur) => fitur.properties.name))], kafe)
  console.log(
    `Total ${kafe.length} kafe (baru di luar kota: ${luarKota}, duplikat dibuang: ${duplikat}).`,
  )
  console.log(`${tanpaAlamat.length} alamat diperkirakan dari jalan terdekat.`)
  for (const item of hilang) {
    console.warn(`PERINGATAN: ${item.nama} (${item.id}) sudah tidak ada di sumber data, dihapus.`)
  }
  console.log(`Tersimpan di ${file}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`${error.message}\nFile data lama tidak diubah.`)
    process.exitCode = 1
  })
}
