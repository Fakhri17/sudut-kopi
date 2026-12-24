<script setup lang="ts">
import { computed, ref } from 'vue'
import { cities } from '@/data/cities'

const daftarProvinsi = [...new Map(cities.map((kota) => [kota.provinsi, kota.namaProvinsi]))].map(
  ([slug, nama]) => ({ slug, nama }),
)

const provinsi = ref('')
const kotaTersedia = computed(() => cities.filter((kota) => kota.provinsi === provinsi.value))
</script>

<template>
  <div class="beranda">
    <section class="pembuka">
      <h1>Temukan sudut ngopi favoritmu.</h1>
      <p>Daftar kafe dan kedai kopi di kotamu, lengkap dengan arah ke Google Maps.</p>
    </section>

    <section aria-labelledby="judul-provinsi">
      <h2 id="judul-provinsi">Pilih provinsi</h2>
      <div class="pilihan">
        <button
          v-for="item in daftarProvinsi"
          :key="item.slug"
          type="button"
          class="kartu"
          :aria-pressed="provinsi === item.slug"
          @click="provinsi = item.slug"
        >
          {{ item.nama }}
        </button>
      </div>
    </section>

    <section v-if="provinsi" class="langkah-kota" aria-labelledby="judul-kota">
      <h2 id="judul-kota">Pilih kota</h2>
      <div class="pilihan">
        <RouterLink
          v-for="kota in kotaTersedia"
          :key="kota.slug"
          class="kartu"
          :to="{ name: 'kota', params: { provinsi: kota.provinsi, kota: kota.slug } }"
        >
          {{ kota.nama }}
          <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.beranda {
  display: grid;
  gap: 36px;
}

h2 {
  margin-bottom: 14px;
  font-size: 1.25rem;
}

.pilihan {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  gap: 12px;
}

.kartu {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 72px;
  padding: 16px 20px;
  border: 1.5px solid var(--garis);
  border-radius: var(--sudut);
  background: var(--permukaan);
  font-size: 1.1rem;
  font-weight: 700;
  text-align: left;
  text-decoration: none;
  transition:
    border-color 0.2s,
    transform 0.2s;
}

.kartu:hover {
  border-color: var(--aksen);
  transform: translateY(-2px);
}

.kartu[aria-pressed='true'] {
  border-color: var(--aksen);
  background: var(--aksen);
  color: var(--di-atas-aksen);
}

.langkah-kota {
  animation: muncul 0.35s ease-out;
}
</style>
