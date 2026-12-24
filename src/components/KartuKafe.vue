<script setup lang="ts">
import { computed } from 'vue'
import type { Kafe } from '@/types'

const props = defineProps<{ kafe: Kafe; namaKota: string; area?: string }>()

const tautan = computed(() => {
  const { nama, alamat, kecamatan, gmaps } = props.kafe
  const lokasi = !alamat || alamat.startsWith('Dekat ') ? kecamatan : alamat
  const kueri = [nama, lokasi, props.namaKota].join(' ')
  return gmaps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kueri)}`
})

const rute = computed(
  () => `https://www.google.com/maps/dir/?api=1&destination=${props.kafe.lat},${props.kafe.lng}`,
)
</script>

<template>
  <article class="kartu">
    <header>
      <h2>{{ kafe.nama }}</h2>
      <span v-if="area" class="lencana">{{ area }}</span>
    </header>

    <p v-if="kafe.alamat" class="baris alamat">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
      {{ kafe.alamat }}
    </p>
    <p v-if="kafe.jam" class="baris">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      {{ kafe.jam }}
    </p>

    <div v-if="kafe.harga || kafe.kategori" class="rincian">
      <div v-if="kafe.harga">
        <p class="label">Harga</p>
        <p>{{ kafe.harga }}</p>
      </div>
      <span v-if="kafe.kategori" class="kategori">{{ kafe.kategori }}</span>
    </div>

    <div class="aksi">
      <a
        class="tombol maps"
        :href="tautan"
        target="_blank"
        rel="noopener"
        :aria-label="`Buka di Gmaps: ${kafe.nama}`"
      >
        Buka di Gmaps
      </a>
      <a
        class="tombol rute"
        :href="rute"
        target="_blank"
        rel="noopener"
        :aria-label="`Rute ke ${kafe.nama}`"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9" /></svg>
        Rute
      </a>
    </div>
  </article>
</template>

<style scoped>
.kartu {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  padding: 20px;
  border: 1.5px solid var(--teks);
  border-radius: var(--sudut);
  background: var(--permukaan);
  overflow-wrap: anywhere;
  transition: transform 0.2s;
}

.kartu:hover {
  transform: translateY(-3px);
}

header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

h2 {
  font-size: 1.25rem;
}

.lencana {
  flex: none;
  padding: 3px 10px;
  border-radius: 99px;
  background: var(--teks);
  color: var(--permukaan);
  font-family: 'Space Mono', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

svg {
  flex: none;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.baris {
  display: flex;
  gap: 8px;
  color: var(--teks-redup);
  font-size: 0.9rem;
  line-height: 1.5;
}

.baris svg {
  margin-top: 3px;
}

.rincian {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding-top: 12px;
  border-top: 1.5px dashed var(--garis);
}

.label {
  color: var(--teks-redup);
  font-family: 'Space Mono', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.kategori {
  padding: 4px 12px;
  border: 1px solid var(--aksen);
  border-radius: 99px;
  color: var(--aksen);
  font-size: 0.8rem;
  font-weight: 700;
}

.aksi {
  display: flex;
  gap: 8px;
  margin-top: auto;
  padding-top: 6px;
}

.aksi .tombol {
  gap: 6px;
  padding: 0 16px;
  font-size: 0.9rem;
}

.maps {
  flex: 1;
  background: var(--teks);
  color: var(--permukaan);
}

.rute {
  border: 1.5px solid var(--garis);
  background: transparent;
  color: var(--teks);
}
</style>
