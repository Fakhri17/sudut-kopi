import assert from 'node:assert/strict'
import { test } from 'node:test'

import { daftarHtml } from '../seo.ts'

const kafe = (ubah) => ({
  id: 'usulan/a',
  nama: 'Kopi A',
  kecamatan: 'Gubeng',
  alamat: 'Jl. A No. 1',
  kategori: 'Kedai Kopi',
  jam: '',
  harga: '',
  lat: -7.5,
  lng: 112.5,
  gmaps: 'https://maps.app.goo.gl/a',
  verified: true,
  ...ubah,
})

test('daftar HTML aman dari isi usulan dan melewati tempat yang disembunyikan', () => {
  const html = daftarHtml(
    [kafe({ nama: '<script>"&' }), kafe({ nama: 'Tersembunyi', verified: false })],
    'Surabaya',
  )
  assert.ok(html.includes('&#60;script&#62;&#34;&#38;'))
  assert.ok(!html.includes('<script>'))
  assert.ok(!html.includes('Tersembunyi'))
})

test('data terstruktur hanya memuat alamat dan koordinat yang pasti', () => {
  const pasti = daftarHtml([kafe()], 'Surabaya')
  assert.match(pasti, /schema\.org\/CafeOrCoffeeShop/)
  assert.match(pasti, /itemprop="streetAddress">Jl\. A No\. 1</)
  assert.match(pasti, /itemprop="latitude" content="-7.5"/)

  for (const alamat of ['Dekat Jalan B, Gubeng, Surabaya', 'Gubeng, Surabaya']) {
    const kira = daftarHtml([kafe({ alamat, gmaps: '', kategori: 'Mall' })], 'Surabaya')
    assert.ok(kira.includes(alamat))
    assert.doesNotMatch(kira, /streetAddress|latitude|CafeOrCoffeeShop/)
  }
})
