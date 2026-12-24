import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  bersihkanAlamat,
  dariApi,
  dariOverpass,
  olahKafe,
  perkiraanAlamat,
  susunAlamat,
  tautanCocok,
} from './fetch-cafes.mjs'

const kotak = (name, minLon) => ({
  type: 'Feature',
  properties: { name },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [minLon, -8],
        [minLon + 1, -8],
        [minLon + 1, -7],
        [minLon, -7],
        [minLon, -8],
      ],
    ],
  },
})
const batas = [kotak('Barat', 112), kotak('Timur', 113)]
const node = (id, name, lon, lat = -7.5) => ({ type: 'node', id, lat, lon, tags: { name } })

test('menentukan kecamatan, termasuk untuk way yang memakai center', () => {
  const way = { type: 'way', id: 2, center: { lat: -7.5, lon: 113.5 }, tags: { name: 'B' } }
  const { kafe } = olahKafe(dariOverpass([node(1, 'A', 112.5), way]), batas, [])
  assert.deepEqual(
    kafe.map(({ id, kecamatan }) => [id, kecamatan]),
    [
      ['node/1', 'Barat'],
      ['way/2', 'Timur'],
    ],
  )
})

test('menandai kafe luar kota dan membuang duplikat berdekatan, bukan cabang yang jauh', () => {
  const { kafe, luarKota, duplikat } = olahKafe(
    dariOverpass([
      node(1, 'Kopi', 112.5),
      node(2, 'KOPI', 112.5001),
      node(3, 'Kopi', 112.51),
      node(4, 'Jauh', 120),
    ]),
    batas,
    [],
  )
  assert.deepEqual(
    kafe.map(({ id, kecamatan }) => [id, kecamatan]),
    [
      ['node/4', 'Luar Surabaya'],
      ['node/1', 'Barat'],
      ['node/3', 'Barat'],
    ],
  )
  assert.equal(luarKota, 1)
  assert.equal(duplikat, 1)
})

test('mempertahankan editan manual walau duplikat barunya muncul lebih dulu', () => {
  const lama = [
    { id: 'node/9', nama: 'Kopi', lat: -7.5, lng: 112.5, gmaps: 'https://x', verified: false },
    { id: 'node/8', nama: 'Tutup', lat: -7.5, lng: 112.6, gmaps: '', verified: true },
  ]
  const { kafe, hilang } = olahKafe(
    dariOverpass([node(1, 'Kopi', 112.5), node(9, 'Baru', 112.5)]),
    batas,
    lama,
  )
  assert.deepEqual(kafe, [lama[0]])
  assert.deepEqual(hilang, [lama[1]])
})

test('mempertahankan tempat dari kontributor dan membuang duplikatnya dari sumber data', () => {
  const lama = [
    { id: 'usulan/kopi-baru', nama: 'Kopi Baru', lat: -7.5, lng: 112.5, verified: true },
    { id: 'node/8', nama: 'Tutup', lat: -7.5, lng: 112.6, verified: true },
  ]
  const { kafe, hilang, duplikat } = olahKafe(
    dariOverpass([node(1, 'kopi baru', 112.5), node(2, 'Lain', 112.5)]),
    batas,
    lama,
  )
  assert.deepEqual(
    kafe.map(({ id }) => id),
    ['usulan/kopi-baru', 'node/2'],
  )
  assert.deepEqual(hilang, [lama[1]])
  assert.equal(duplikat, 1)
})

test('menyusun alamat dari addr:*', () => {
  assert.equal(
    susunAlamat({ 'addr:street': 'Jl. Pregolan', 'addr:housenumber': 'Nomor 2' }),
    'Jl. Pregolan No. 2',
  )
  assert.equal(susunAlamat({ 'addr:full': 'Jl. A 1', 'addr:street': 'Jl. B' }), 'Jl. A 1')
  assert.equal(susunAlamat({ 'addr:city': 'Surabaya' }), '')
})

test('memakai kecamatan dari alamat kalau link API mengarah ke tempat lain', () => {
  const [kandidat] = dariApi([
    {
      id: 1,
      name: 'Warkop Pojok',
      category: 'Cafe',
      address: 'Warkop Pojok, Jalan Besar, RW 10, Timur, Surabaya, Jawa Timur, 60175, Indonesia',
      price_range: '',
      opening_hours: '',
      latitude: -7.5,
      longitude: 112.5,
      verified: true,
      gmaps_status: 'Temporarily closed',
      gmaps_url: 'https://www.google.com/maps/place/Kopi+Kenangan/data=x',
    },
  ])
  const [kafe] = olahKafe([kandidat], batas, []).kafe
  assert.equal(kafe.kecamatan, 'Timur')
  assert.equal(kafe.alamat, 'Jalan Besar')
  assert.equal(kafe.gmaps, '')
  assert.equal(kafe.jam, '')
  assert.equal('kecamatanAlamat' in kafe, false)
})

test('mengubah data dari API tanpa membuang yang bukan kafe', () => {
  const item = (id, name, category, ubah) => ({
    id,
    name,
    category,
    address: category,
    price_range: 'Rp 25–50 rb',
    opening_hours: 'Tutup pukul 22.00',
    latitude: -7.5,
    longitude: 112.5,
    verified: true,
    gmaps_status: 'Operational',
    gmaps_url: `https://www.google.com/maps/place/${name.replaceAll(' ', '+')}/data=x`,
    ...ubah,
  })
  const hasil = dariApi([
    item(1, 'Titik Temu', 'Kedai Kopi'),
    item(2, 'Juita Coffee', 'Restoran'),
    item(6, 'Kopi Asing', 'Kafe', { gmaps_url: 'https://contoh.test' }),
    item(7, 'Kopi Industri', 'Kafe', {
      price_range: 'QM4W+F8F, Jl. Dumar IndustriBuka',
      opening_hours: '12.00',
    }),
    item(3, 'Mie Mapan', 'Mi'),
    item(4, 'Jaya Coffee', 'Grosir Kopi'),
    item(5, 'Libur', 'Kafe', { gmaps_status: 'Temporarily closed' }),
    item(8, 'Bubar', 'Kafe', { gmaps_status: 'Permanently closed' }),
  ])
  assert.deepEqual(
    hasil.map(({ id, alamat, kategori, jam, harga }) => [id, alamat, kategori, jam, harga]),
    [
      ['api/1', '', 'Kedai Kopi', 'Tutup pukul 22.00', 'Rp 25–50 rb'],
      ['api/2', '', 'Restoran', 'Tutup pukul 22.00', 'Rp 25–50 rb'],
      ['api/6', '', 'Kafe', 'Tutup pukul 22.00', 'Rp 25–50 rb'],
      ['api/7', 'Jl. Dumar Industri', 'Kafe', '', ''],
      ['api/3', '', 'Mi', 'Tutup pukul 22.00', 'Rp 25–50 rb'],
      ['api/4', '', 'Grosir Kopi', 'Tutup pukul 22.00', 'Rp 25–50 rb'],
      ['api/5', '', 'Kafe', 'Tutup sementara', 'Rp 25–50 rb'],
    ],
  )
  assert.equal(hasil.find(({ id }) => id === 'api/6').gmaps, '')
})

test('membersihkan alamat dari API', () => {
  const bersih = (alamat) => bersihkanAlamat(alamat, new Set(['Kedai Kopi', 'Jalan']))
  assert.equal(bersih('Kedai Kopi'), '')
  assert.equal(bersih('PMPW+CF3, Jalan'), '')
  assert.equal(bersih('MP54+M9H, Jl. Kenari'), 'Jl. Kenari')
  assert.equal(bersih('no, Jl. Pakis No.74'), 'Jl. Pakis No.74')
  assert.equal(
    bersih('A  4,7(961) · Rp 50–100 rbKafe · Jl. Jambi No.47Buka · Tutup pukul 22.00'),
    'Jl. Jambi No.47',
  )
  assert.equal(
    bersih('Shae Cafe, 5, Jalan Bawean, RW 04, Ngagel, Surabaya, Indonesia'),
    'Jalan Bawean No. 5',
  )
  assert.equal(bersih('Atom Cafe, Jalan Bunguran, RW 04, Surabaya, Indonesia'), 'Jalan Bunguran')
})

test('mendeteksi link yang mengarah ke tempat lain', () => {
  const cocok = (nama, tempat) =>
    tautanCocok(nama, `https://www.google.com/maps/place/${tempat}/data=x`)
  assert.equal(cocok('Bon Cafe', 'BONCAFE+GRAHA+FAMILI'), true)
  assert.equal(cocok('Warkop 69', 'Warkop+69'), true)
  assert.equal(cocok('A Cafe', 'E_cafe'), false)
  assert.equal(cocok('Surabaya CAFÈ', 'SERASA+CAFE+SURABAYA'), false)
  assert.equal(cocok('Warkop Pojok Krembangan', 'Kopi+Kenangan+-+BP+Margorejo'), false)
})

test('memperkirakan alamat dari jalan terdekat', () => {
  const jalan = (name, lat) => ({
    tags: { name },
    geometry: [
      { lat, lon: 112.4 },
      { lat, lon: 112.6 },
    ],
  })
  const kafe = { lat: -7.5, lng: 112.5, kecamatan: 'Barat' }
  assert.equal(
    perkiraanAlamat(kafe, [jalan('Jalan Jauh', -7.5008), jalan('Jalan Dekat', -7.5002)], 'Kota'),
    'Dekat Jalan Dekat, Barat, Kota',
  )
  assert.equal(perkiraanAlamat(kafe, [jalan('Jalan Jauh', -7.51)], 'Kota'), 'Barat, Kota')
})
