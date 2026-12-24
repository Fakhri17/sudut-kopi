<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import GambarKafe from '@/components/GambarKafe.vue'
import KartuKafe from '@/components/KartuKafe.vue'
import { cities } from '@/data/cities'
import type { Kafe } from '@/types'

const PER_HALAMAN = 24
const kota = cities[0]!

const status = ref<'memuat' | 'siap' | 'gagal'>('memuat')
const semuaKafe = ref<Kafe[]>([])
const area = ref('')
const kecamatan = ref('')
const kataKunci = ref('')
const batasTampil = ref(PER_HALAMAN)

async function muat() {
  status.value = 'memuat'
  try {
    const { default: data } = await import('@/data/cafes/jawa-timur/surabaya.json')
    semuaKafe.value = data.filter((kafe) => kafe.verified)
    status.value = 'siap'
  } catch {
    status.value = 'gagal'
  }
}
muat()

const tabArea = computed(() => [
  { nama: '', label: 'Semua', jumlah: semuaKafe.value.length },
  ...(kota.area ?? []).map((item) => ({
    nama: item.nama,
    label: item.nama,
    jumlah: semuaKafe.value.filter((kafe) => item.kecamatan.includes(kafe.kecamatan)).length,
  })),
])

const kafeArea = computed(() => {
  const terpilih = kota.area?.find((item) => item.nama === area.value)
  if (!terpilih) return semuaKafe.value
  return semuaKafe.value.filter((kafe) => terpilih.kecamatan.includes(kafe.kecamatan))
})

const pilihanKecamatan = computed(() => {
  const jumlah = new Map<string, number>()
  for (const kafe of kafeArea.value) {
    jumlah.set(kafe.kecamatan, (jumlah.get(kafe.kecamatan) ?? 0) + 1)
  }
  return [...jumlah].sort(([a], [b]) => a.localeCompare(b, 'id'))
})

const hasil = computed(() => {
  const kunci = kataKunci.value.trim().toLowerCase()
  return kafeArea.value.filter(
    (kafe) =>
      (!kecamatan.value || kafe.kecamatan === kecamatan.value) &&
      kafe.nama.toLowerCase().includes(kunci),
  )
})

watch(area, () => (kecamatan.value = ''))
watch(hasil, () => (batasTampil.value = PER_HALAMAN))

function resetFilter() {
  area.value = ''
  kecamatan.value = ''
  kataKunci.value = ''
}
</script>

<template>
  <div>
    <section class="pembuka">
      <h1>Tempat ngopi di {{ kota.nama }}</h1>
      <p>Cari namanya atau pilih kecamatan, lalu buka lokasinya di Google Maps.</p>
      <div class="taburan" aria-hidden="true">
        <GambarKafe v-for="n in 7" :key="n" jenis="biji" />
      </div>
    </section>

    <p v-if="status === 'memuat'" class="info" role="status">Memuat daftar kafe...</p>

    <div v-else-if="status === 'gagal'" class="kosong" role="alert">
      <h2>Daftar kafe gagal dimuat</h2>
      <p>Periksa koneksi internetmu, lalu coba lagi.</p>
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </div>

    <div v-else-if="!semuaKafe.length" class="kosong">
      <h2>Belum ada data kafe</h2>
      <p>Daftar kafe di {{ kota.nama }} belum tersedia.</p>
    </div>

    <template v-else>
      <div v-if="kota.area" class="tab" role="group" aria-label="Area">
        <button
          v-for="item in tabArea"
          :key="item.nama"
          type="button"
          :aria-pressed="area === item.nama"
          @click="area = item.nama"
        >
          {{ item.label }} <span>{{ item.jumlah }}</span>
        </button>
      </div>

      <div class="saringan">
        <label>
          Cari nama kafe
          <input v-model="kataKunci" type="search" />
        </label>
        <label>
          Kecamatan
          <select v-model="kecamatan">
            <option value="">Semua kecamatan</option>
            <option v-for="[nama, jumlah] in pilihanKecamatan" :key="nama" :value="nama">
              {{ nama }} ({{ jumlah }})
            </option>
          </select>
        </label>
      </div>

      <p class="info" role="status">{{ hasil.length }} tempat ngopi</p>

      <ul v-if="hasil.length" class="daftar">
        <li v-for="kafe in hasil.slice(0, batasTampil)" :key="kafe.id">
          <KartuKafe :kafe="kafe" :nama-kota="kota.nama" />
        </li>
      </ul>
      <div v-else class="kosong">
        <h2>Belum ketemu</h2>
        <p>Tidak ada kafe yang cocok dengan pencarian dan filter ini.</p>
        <button type="button" class="tombol" @click="resetFilter">Hapus filter</button>
      </div>

      <div v-if="hasil.length > batasTampil" class="lagi">
        <button type="button" class="tombol" @click="batasTampil += PER_HALAMAN">
          Muat lebih banyak
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* border-image melebarkan warna ke tepi layar tanpa scroll horizontal. */
.pembuka {
  --kartu: var(--kopi);
  --tinta: var(--susu);

  position: relative;
  padding-block: 32px 40px;
  border-image: linear-gradient(var(--kopi) 0 0) fill 0 / 0 / 0 100vw;
  color: var(--susu);
}

.pembuka h1 {
  max-width: calc(100% - 116px);
  font-size: clamp(2.25rem, 7vw, 4rem);
  letter-spacing: -0.04em;
  line-height: 1.05;
}

.pembuka p {
  margin-top: 12px;
}

.taburan {
  position: absolute;
  top: -8px;
  right: 0;
  width: 104px;
  height: 130px;
}

.taburan svg {
  position: absolute;
  top: var(--y);
  left: var(--x);
  width: var(--besar);
  rotate: var(--putar);
}

.taburan svg:nth-child(1) {
  --x: 30%;
  --y: 0%;
  --besar: 62%;
  --putar: 38deg;
}

.taburan svg:nth-child(2) {
  --x: 0%;
  --y: 48%;
  --besar: 40%;
  --putar: -52deg;
}

.taburan svg:nth-child(3) {
  --x: 56%;
  --y: 58%;
  --besar: 46%;
  --putar: 104deg;
}

.taburan svg:nth-child(n + 4) {
  display: none;
}

.tab {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
  margin-top: 16px;
}

.tab button {
  flex: none;
  min-height: 44px;
  padding: 0;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  color: var(--teks-redup);
  font-weight: 600;
}

.tab button:hover {
  border-color: var(--garis);
}

.tab button:active {
  border-color: var(--garis-kontrol);
}

.tab span {
  margin-left: 2px;
  font-size: 0.8rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.tab button[aria-pressed='true'] {
  border-color: var(--teks);
  color: var(--teks);
  font-weight: 800;
}

.saringan {
  display: grid;
  gap: 12px 20px;
  margin-top: 20px;
}

.saringan label {
  min-width: 0;
  font-size: 0.875rem;
  font-weight: 600;
}

.saringan input,
.saringan select {
  display: block;
  width: 100%;
  min-height: 48px;
  margin-top: 6px;
  padding: 0 14px;
  border: 1px solid var(--garis-kontrol);
  border-radius: var(--sudut);
  background: var(--latar);
  font-size: 1rem;
  font-weight: 400;
}

.saringan input:hover,
.saringan select:hover {
  border-color: var(--teks);
}

.info {
  margin: 28px 0 12px;
  color: var(--teks-redup);
  font-size: 0.9rem;
}

.daftar {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 16px;
  padding: 0;
  list-style: none;
}

.daftar li {
  --kartu: var(--kopi);
  --tinta: var(--susu);
  --putar: -24deg;
}

.daftar li:nth-child(3n) {
  --putar: 28deg;
}

.daftar li:nth-child(5n) {
  --putar: 74deg;
}

.kosong {
  display: grid;
  justify-items: start;
  gap: 12px;
  padding-block: 40px;
}

.lagi {
  margin-top: 28px;
}

@media (min-width: 640px) {
  .saringan {
    grid-template-columns: 2fr 1fr;
  }
}

@media (min-width: 1120px) {
  .pembuka h1 {
    max-width: none;
  }

  .taburan {
    top: -56px;
    width: 300px;
    height: 230px;
  }

  .taburan svg:nth-child(1) {
    --x: 34%;
    --y: 18%;
    --besar: 40%;
  }

  .taburan svg:nth-child(2) {
    --x: 4%;
    --y: 46%;
    --besar: 28%;
  }

  .taburan svg:nth-child(3) {
    --x: 67%;
    --y: 50%;
    --besar: 32%;
  }

  .taburan svg:nth-child(n + 4) {
    display: block;
  }

  .taburan svg:nth-child(4) {
    --x: 38%;
    --y: 68%;
    --besar: 22%;
    --putar: 12deg;
  }

  .taburan svg:nth-child(5) {
    --x: 76%;
    --y: 22%;
    --besar: 20%;
    --putar: -30deg;
  }

  .taburan svg:nth-child(6) {
    --x: 12%;
    --y: 14%;
    --besar: 18%;
    --putar: 80deg;
  }

  .taburan svg:nth-child(7) {
    --x: -16%;
    --y: 80%;
    --besar: 16%;
    --putar: 130deg;
  }
}
</style>
