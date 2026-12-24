import assert from 'node:assert/strict'
import { test } from 'node:test'
import { jenisTempat } from '../src/data/jenis.ts'

test('jenisTempat memilih gambar dari kategori', () => {
  const harapan = {
    biji: ['Kedai Kopi', 'Toko kopi', 'Bar Kopi Espresso'],
    piring: ['Restoran', 'Mi', 'Steak', 'Jawa Timur', 'Korea', 'Makanan Siap Saji'],
    cangkir: ['Kafe', 'Cafe', 'Kedai Teh', 'Komplek Militer', 'Toko Alat Dapur', ''],
  }
  for (const [jenis, daftar] of Object.entries(harapan)) {
    for (const kategori of daftar) assert.equal(jenisTempat(kategori), jenis, kategori)
  }
})
