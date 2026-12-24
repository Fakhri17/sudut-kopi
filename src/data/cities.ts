import type { Kota } from '../types'

export const cities: Kota[] = [
  {
    provinsi: 'jawa-timur',
    namaProvinsi: 'Jawa Timur',
    slug: 'surabaya',
    nama: 'Surabaya',
    osm: { nama: 'Surabaya', adminLevel: 5, adminLevelKecamatan: 6 },
    apiKafe: 'https://surabaya-cafe-api.vercel.app/api/cafes',
    area: [
      { nama: 'Pusat', kecamatan: ['Tegalsari', 'Genteng', 'Bubutan', 'Simokerto'] },
      {
        nama: 'Utara',
        kecamatan: ['Pabean Cantian', 'Semampir', 'Krembangan', 'Kenjeran', 'Bulak'],
      },
      {
        nama: 'Timur',
        kecamatan: [
          'Tambaksari',
          'Gubeng',
          'Rungkut',
          'Tenggilis Mejoyo',
          'Gunung Anyar',
          'Sukolilo',
          'Mulyorejo',
        ],
      },
      {
        nama: 'Selatan',
        kecamatan: [
          'Sawahan',
          'Wonokromo',
          'Karang Pilang',
          'Dukuh Pakis',
          'Wiyung',
          'Wonocolo',
          'Gayungan',
          'Jambangan',
        ],
      },
      {
        nama: 'Barat',
        kecamatan: [
          'Tandes',
          'Sukomanunggal',
          'Asemrowo',
          'Benowo',
          'Pakal',
          'Lakarsantri',
          'Sambikerep',
        ],
      },
    ],
  },
]
