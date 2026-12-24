import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { POLA_GMAPS } from '../src/data/gmaps.ts'

const baca = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')
const polaGmaps = new RegExp(`^(?:${POLA_GMAPS})$`, 'v')

test('kolom form usulan sama dengan cetakan yang dibaca Netlify', async () => {
  const kolom = async (path) =>
    [...new Set([...(await baca(path)).matchAll(/ name="([^"]+)"/g)].map(([, nama]) => nama))]
      .filter((nama) => nama !== 'robots')
      .sort()
  assert.deepEqual(await kolom('src/components/FormUsulan.vue'), await kolom('public/__forms.html'))
})

test('hanya menerima link Google Maps', () => {
  for (const url of [
    'https://maps.app.goo.gl/AbC123',
    'https://www.google.com/maps/place/Kopi/data=x',
    'https://www.google.co.id/maps?q=kopi',
    'https://maps.google.com/?cid=1',
    'https://goo.gl/maps/AbC123',
  ]) {
    assert.match(url, polaGmaps)
  }
  for (const url of [
    'javascript:alert(1)//https://www.google.com/maps/x',
    'http://www.google.com/maps/place/x',
    'https://www.google.com/maps.contoh.test/x',
    'https://maps.google.com.contoh.test/x',
    'https://contoh.test/?u=https://www.google.com/maps/x',
  ]) {
    assert.doesNotMatch(url, polaGmaps)
  }
})

test('data kafe punya id unik dan link yang aman', async () => {
  const kafe = JSON.parse(await baca('src/data/cafes/jawa-timur/surabaya.json'))
  assert.equal(new Set(kafe.map(({ id }) => id)).size, kafe.length)
  assert.deepEqual(
    kafe.filter(({ gmaps }) => gmaps && !polaGmaps.test(gmaps)),
    [],
  )
})
