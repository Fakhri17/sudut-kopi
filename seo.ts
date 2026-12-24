import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import type { HtmlTagDescriptor, Plugin } from 'vite'

import { cities } from './src/data/cities.ts'
import { jenisTempat } from './src/data/jenis.ts'
import type { Kafe } from './src/types.ts'

const AREA_VUE = '<div id="app"></div>'
const KATEGORI_KAFE = /cafe|kafe|(kedai|toko|bar|stan) kopi/i

const aman = (teks: string) => teks.replace(/[&<>"]/g, (huruf) => `&#${huruf.charCodeAt(0)};`)

function jenisSchema(kategori: string) {
  if (KATEGORI_KAFE.test(kategori)) return 'CafeOrCoffeeShop'
  return jenisTempat(kategori) === 'piring' ? 'FoodEstablishment' : 'LocalBusiness'
}

function barisKafe({ nama, alamat, kategori, kecamatan, lat, lng, gmaps }: Kafe, kota: string) {
  const skema = (jenis: string) => `itemscope itemtype="https://schema.org/${jenis}"`
  const meta = (nama: string, isi: string | number) => `<meta itemprop="${nama}" content="${isi}">`
  // Alamat berawalan "Dekat" hanya perkiraan, jadi tidak dinyatakan sebagai alamat resmi.
  const perkiraan = !alamat || alamat.startsWith('Dekat ') || alamat.startsWith(`${kecamatan},`)
  const jalan = perkiraan ? aman(alamat) : `<span itemprop="streetAddress">${aman(alamat)}</span>`
  const lokasi = kecamatan.startsWith('Luar ') ? '' : meta('addressLocality', kota)
  // Koordinat entri tanpa link Google Maps bisa salah tempat.
  const titik = gmaps
    ? `<span itemprop="geo" ${skema('GeoCoordinates')}>${meta('latitude', lat)}${meta('longitude', lng)}</span>`
    : ''
  return (
    `<li ${skema(jenisSchema(kategori))}><strong itemprop="name">${aman(nama)}</strong> ` +
    `<span itemprop="address" ${skema('PostalAddress')}>${jalan}${lokasi}${meta('addressCountry', 'ID')}</span>${titik}</li>`
  )
}

export function daftarHtml(semua: Kafe[], kota: string) {
  const tampil = semua.filter((kafe) => kafe.verified)
  const kecamatan = [...new Set(tampil.map((kafe) => kafe.kecamatan))].sort((a, b) =>
    a.localeCompare(b, 'id'),
  )
  const bagian = kecamatan.map((nama) => {
    const baris = tampil.filter((kafe) => kafe.kecamatan === nama)
    return `<h3>${aman(nama)}</h3><ul>${baris.map((kafe) => barisKafe(kafe, kota)).join('')}</ul>`
  })
  return `<details class="semua-tempat"><summary><h2>Semua tempat ngopi di ${aman(kota)}</h2></summary>${bagian.join('')}</details>`
}

export function seo(situs: string | undefined): Plugin {
  let root = ''
  let folder = ''
  let build = false
  let daftar = ''
  const beranda = situs && new URL('/', situs).href

  function tagSitus(): HtmlTagDescriptor[] {
    if (!beranda) return []
    const gambar = new URL('/og.png', beranda).href
    const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({
      tag: 'meta',
      attrs,
      injectTo: 'head',
    })
    return [
      { tag: 'link', attrs: { rel: 'canonical', href: beranda }, injectTo: 'head' },
      meta({ property: 'og:url', content: beranda }),
      meta({ property: 'og:image', content: gambar }),
      meta({ property: 'og:image:width', content: '1200' }),
      meta({ property: 'og:image:height', content: '630' }),
      meta({
        property: 'og:image:alt',
        content: 'Tulisan Tempat ngopi di Surabaya dengan gambar biji kopi',
      }),
      {
        tag: 'script',
        attrs: { type: 'application/ld+json' },
        injectTo: 'head',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Sudut Kopi',
          url: beranda,
          inLanguage: 'id',
        }),
      },
    ]
  }

  return {
    name: 'seo',
    configResolved(config) {
      root = config.root
      folder = resolve(root, config.build.outDir)
      build = config.command === 'build'
    },
    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        const { provinsi, slug, nama } = cities[0]!
        const file = join(root, 'src/data/cafes', provinsi, `${slug}.json`)
        daftar = daftarHtml(JSON.parse(await readFile(file, 'utf8')), nama)
        // Di luar area Vue supaya daftarnya tidak hilang saat Vue mulai berjalan.
        return { html: html.replace(AREA_VUE, () => AREA_VUE + daftar), tags: tagSitus() }
      },
    },
    generateBundle() {
      if (!beranda) return
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${beranda}sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${beranda}</loc></url>\n</urlset>\n`,
      })
    },
    // Netlify memakai 404.html untuk alamat yang tidak ada, dengan status 404 yang benar.
    async closeBundle() {
      if (!build) return
      const html = await readFile(join(folder, 'index.html'), 'utf8')
      await writeFile(
        join(folder, '404.html'),
        html.replace(daftar, () => ''),
      )
    },
  }
}
