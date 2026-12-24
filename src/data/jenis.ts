export type Jenis = 'biji' | 'cangkir' | 'piring'

const KOPI = /kopi|espresso/i
const MAKANAN =
  /resto|restaurant|makan|masakan|hidangan|steak|bbq|ayam|bakso|soto|ikan|nasi|roti|dapur umum|dapur komersial|kitchen|katering|pujasera|food court|^(mi|china|korea|jepang|italia|indonesia|sunda|jawa .*|timur tengah)$/i

export function jenisTempat(kategori: string): Jenis {
  if (KOPI.test(kategori)) return 'biji'
  if (MAKANAN.test(kategori)) return 'piring'
  return 'cangkir'
}
