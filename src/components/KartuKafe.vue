<script setup lang="ts">
import { computed } from 'vue'
import GambarKafe from '@/components/GambarKafe.vue'
import { jenisTempat } from '@/data/jenis'
import type { Kafe } from '@/types'

const props = defineProps<{ kafe: Kafe; namaKota: string }>()

defineEmits<{ usul: [] }>()

const tautan = computed(() => {
  const { nama, alamat, kecamatan, gmaps } = props.kafe
  const lokasi = !alamat || alamat.startsWith('Dekat ') ? kecamatan : alamat
  const kueri = [nama, lokasi, props.namaKota].join(' ')
  return gmaps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kueri)}`
})
</script>

<template>
  <article class="kartu">
    <div class="judul">
      <h2>{{ kafe.nama }}</h2>
      <p v-if="kafe.kategori" class="kategori">{{ kafe.kategori }}</p>
    </div>
    <p v-if="kafe.alamat" class="alamat">{{ kafe.alamat }}</p>

    <a
      class="tombol maps"
      :href="tautan"
      target="_blank"
      rel="noopener"
      :aria-label="`Buka di Gmaps: ${kafe.nama}`"
    >
      Buka di Gmaps
    </a>
    <button
      type="button"
      class="tombol-teks usul"
      :aria-label="`Usulkan perubahan: ${kafe.nama}`"
      @click="$emit('usul')"
    >
      Usulkan perubahan
    </button>
    <GambarKafe class="gambar" :jenis="jenisTempat(kafe.kategori)" />
  </article>
</template>

<style scoped>
.kartu {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  height: 100%;
  min-height: 232px;
  padding: 22px;
  overflow: hidden;
  /* Menjaga tepi kartu tetap utuh saat gambar krem terpotong di pojok. */
  border: 2px solid var(--kartu);
  border-radius: var(--sudut-kartu);
  background: var(--kartu);
  color: var(--tinta);
  font-size: 0.9rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.judul {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-bottom: 8px;
}

h2 {
  min-width: 0;
  font-size: 1.3rem;
}

.kategori {
  flex: none;
  max-width: 45%;
  padding: 4px 10px;
  border-radius: 8px 8px 8px 2px;
  background: var(--tinta);
  color: var(--kartu);
  font-size: 0.75rem;
  font-weight: 800;
  line-height: 1.4;
}

/* Jarak ini menyisakan tempat untuk gambar di pojok, sepanjang apa pun alamatnya. */
.alamat {
  margin-bottom: 24px;
}

.maps {
  margin-top: auto;
  padding-inline: 16px;
  background: var(--tinta);
  color: var(--kartu);
}

.maps:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.usul {
  margin-block: 4px -12px;
}

.maps:focus-visible,
.usul:focus-visible {
  outline-color: var(--tinta);
}

.gambar {
  position: absolute;
  right: -22px;
  bottom: -26px;
  width: 128px;
  height: 128px;
  transform: rotate(var(--putar));
  transition: transform 0.4s ease-out;
}

.kartu:hover .gambar {
  transform: rotate(calc(var(--putar) + 20deg));
}
</style>
