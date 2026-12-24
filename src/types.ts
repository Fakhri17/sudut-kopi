export interface Kafe {
  id: string
  nama: string
  kecamatan: string
  alamat: string
  kategori: string
  jam: string
  harga: string
  lat: number
  lng: number
  gmaps: string
  verified: boolean
}

export interface Area {
  nama: string
  kecamatan: string[]
}

export interface Kota {
  provinsi: string
  namaProvinsi: string
  slug: string
  nama: string
  osm: {
    nama: string
    adminLevel: number
    adminLevelKecamatan: number
  }
  apiKafe?: string
  area?: Area[]
}
