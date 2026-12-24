<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import KartuKafe from '@/components/KartuKafe.vue'
import { cities } from '@/data/cities'
import type { Kafe } from '@/types'

const PER_HALAMAN = 24
const berkasKafe = import.meta.glob<Kafe[]>('../data/cafes/*/*.json', { import: 'default' })

const props = defineProps<{ provinsi: string; kota: string }>()

const kota = cities.find((item) => item.provinsi === props.provinsi && item.slug === props.kota)!

const status = ref<'memuat' | 'siap' | 'gagal'>('memuat')
const semuaKafe = ref<Kafe[]>([])
const area = ref('')
const kecamatan = ref('')
const kataKunci = ref('')
const batasTampil = ref(PER_HALAMAN)

async function muat() {
  status.value = 'memuat'
  try {
    const data = await berkasKafe[`../data/cafes/${props.provinsi}/${props.kota}.json`]?.()
    semuaKafe.value = data?.filter((kafe) => kafe.verified) ?? []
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

function namaArea(kafe: Kafe) {
  return kota.area?.find((item) => item.kecamatan.includes(kafe.kecamatan))?.nama
}

function resetFilter() {
  area.value = ''
  kecamatan.value = ''
  kataKunci.value = ''
}
</script>

<template>
  <div>
    <RouterLink v-if="cities.length > 1" to="/" class="kembali">← Ganti kota</RouterLink>
    <section class="pembuka">
      <h1>Temukan sudut ngopi favoritmu.</h1>
      <p>Daftar kafe dan kedai kopi di {{ kota.nama }}, lengkap dengan link Google Maps.</p>
    </section>

    <div v-if="status === 'memuat'" role="status">
      <p class="info">Memuat daftar kafe...</p>
      <div class="daftar" aria-hidden="true">
        <div v-for="n in 6" :key="n" class="kerangka"></div>
      </div>
    </div>

    <div v-else-if="status === 'gagal'" class="kosong" role="alert">
      <h2>Daftar kafe gagal dimuat</h2>
      <p>Periksa koneksi internetmu, lalu coba lagi.</p>
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </div>

    <div v-else-if="!semuaKafe.length" class="kosong">
      <h2>Belum ada data kafe</h2>
      <p>Daftar kafe di {{ kota.nama }} belum tersedia.</p>
      <RouterLink v-if="cities.length > 1" to="/" class="tombol">Pilih kota lain</RouterLink>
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
        <input
          v-model="kataKunci"
          type="search"
          placeholder="Cari nama kafe"
          aria-label="Cari nama kafe"
        />
        <select v-model="kecamatan" aria-label="Kecamatan">
          <option value="">Semua kecamatan</option>
          <option v-for="[nama, jumlah] in pilihanKecamatan" :key="nama" :value="nama">
            {{ nama }} ({{ jumlah }})
          </option>
        </select>
      </div>

      <p class="info" role="status">{{ hasil.length }} tempat ngopi</p>

      <ul v-if="hasil.length" class="daftar">
        <li
          v-for="(kafe, index) in hasil.slice(0, batasTampil)"
          :key="kafe.id"
          :style="{ animationDelay: `${(index % PER_HALAMAN) * 25}ms` }"
        >
          <KartuKafe :kafe="kafe" :nama-kota="kota.nama" :area="namaArea(kafe)" />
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
.kembali {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--teks-redup);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
}

.kembali:hover {
  color: var(--aksen);
}

.tab {
  display: flex;
  gap: 8px;
  margin: 24px -20px 0;
  padding: 4px 20px;
  overflow-x: auto;
  scrollbar-width: none;
}

.tab button {
  flex: none;
  min-height: 44px;
  padding: 0 16px;
  border: 1.5px solid var(--garis);
  border-radius: var(--sudut-kecil);
  background: var(--permukaan);
  font-weight: 700;
  transition:
    background-color 0.2s,
    border-color 0.2s,
    color 0.2s;
}

.tab button:hover {
  border-color: var(--aksen);
}

.tab span {
  margin-left: 4px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.tab button[aria-pressed='true'] {
  border-color: var(--aksen);
  background: var(--aksen);
  color: var(--di-atas-aksen);
}

.saringan {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

.saringan input,
.saringan select {
  width: 100%;
  min-width: 0;
  min-height: 48px;
  padding: 0 16px;
  border: 1.5px solid var(--garis);
  border-radius: var(--sudut-kecil);
  background: var(--permukaan);
}

.saringan input::placeholder {
  color: var(--teks-redup);
  opacity: 1;
}

.info {
  margin: 20px 0 12px;
  color: var(--teks-redup);
  font-size: 0.9rem;
}

.daftar {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: 14px;
  padding: 0;
  list-style: none;
}

.daftar li {
  animation: muncul 0.4s ease-out backwards;
}

.kerangka {
  height: 168px;
  border-radius: var(--sudut);
  background: var(--garis);
  animation: denyut 1.2s ease-in-out infinite alternate;
}

@keyframes denyut {
  to {
    opacity: 0.45;
  }
}

.kosong {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding-block: 56px;
  text-align: center;
}

.lagi {
  display: flex;
  justify-content: center;
  margin-top: 28px;
}

@media (min-width: 640px) {
  .saringan {
    grid-template-columns: 2fr 1fr;
  }
}
</style>
