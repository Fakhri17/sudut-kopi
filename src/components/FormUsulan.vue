<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import GambarKafe from '@/components/GambarKafe.vue'
import { POLA_GMAPS } from '@/data/gmaps'
import type { Kafe, Kota } from '@/types'

const props = defineProps<{ kota: Kota }>()

const KOSONG = { nama: '', kategori: '', alamat: '', kecamatan: '', gmaps: '' }
const KOLOM = Object.keys(KOSONG) as (keyof typeof KOSONG)[]

const dialog = useTemplateRef('dialog')
const judul = useTemplateRef('judul')
const kafe = ref<Kafe>()
const isi = reactive({ ...KOSONG })
const tutup = ref(false)
const catatan = ref('')
const pengirim = ref('')
const status = ref<'isi' | 'mengirim' | 'terkirim'>('isi')
const pesan = ref('')
const terbuka = ref(false)

const pilihanKecamatan = computed(() =>
  (props.kota.area ?? [])
    .flatMap((area) => area.kecamatan)
    .sort((a, b) => a.localeCompare(b, 'id')),
)
const diubah = computed(() => KOLOM.filter((kolom) => isi[kolom] !== kafe.value?.[kolom]))

function buka(target?: Kafe) {
  const formBaru = target?.id !== kafe.value?.id || status.value === 'terkirim'
  if (formBaru && status.value !== 'mengirim') {
    kafe.value = target
    for (const kolom of KOLOM) isi[kolom] = target?.[kolom] ?? ''
    tutup.value = false
    catatan.value = ''
    status.value = 'isi'
    pesan.value = ''
  }
  dialog.value?.show()
  judul.value?.focus()
  terbuka.value = true
}

async function kirim(event: Event) {
  if (kafe.value && !diubah.value.length && !tutup.value && !catatan.value) {
    pesan.value = 'Belum ada yang diubah. Betulkan datanya atau tulis catatan dulu.'
    return
  }
  const data = [...new FormData(event.target as HTMLFormElement)] as [string, string][]
  status.value = 'mengirim'
  pesan.value = ''
  try {
    const respons = await fetch('/__forms.html', {
      method: 'POST',
      body: new URLSearchParams(data),
      signal: AbortSignal.timeout(20_000),
    })
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`)
    status.value = 'terkirim'
    judul.value?.focus()
  } catch {
    status.value = 'isi'
    pesan.value = 'Usulan gagal dikirim. Isianmu masih ada, coba kirim lagi sebentar lagi.'
  }
}

defineExpose({ buka })
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="judul-usulan"
    @keydown.esc="dialog?.close()"
    @close="terbuka = false"
  >
    <h2 id="judul-usulan" ref="judul" tabindex="-1">
      <template v-if="status === 'terkirim'">Usulan terkirim</template>
      <template v-else>{{ kafe ? 'Usulkan perubahan' : 'Tambah tempat' }}</template>
    </h2>

    <p v-if="status === 'terkirim'">
      Terima kasih. Usulanmu dicek dulu, jadi belum langsung muncul di daftar.
    </p>

    <form v-else name="usulan" @submit.prevent="kirim">
      <input type="hidden" name="form-name" value="usulan" />
      <input type="hidden" name="jenis" :value="kafe ? 'Usulkan perubahan' : 'Tambah tempat'" />
      <input type="hidden" name="id" :value="kafe?.id" />
      <input type="hidden" name="diubah" :value="kafe && diubah.join(', ')" />
      <label hidden>Jangan diisi <input name="bot-field" tabindex="-1" autocomplete="off" /></label>

      <p>
        {{
          kafe ? 'Betulkan bagian yang salah saja.' : 'Isi data tempat yang belum ada di daftar.'
        }}
        Usulan dicek dulu sebelum ditampilkan.
      </p>

      <label class="isian">
        Nama tempat
        <input v-model.trim="isi.nama" name="nama" required maxlength="100" autocomplete="off" />
      </label>
      <label class="isian">
        Kategori
        <input
          v-model.trim="isi.kategori"
          name="kategori"
          list="daftar-kategori"
          :required="!kafe"
          maxlength="50"
          autocomplete="off"
        />
      </label>
      <datalist id="daftar-kategori">
        <option value="Kedai Kopi" />
        <option value="Kafe" />
        <option value="Restoran" />
        <option value="Toko Roti" />
      </datalist>
      <label class="isian">
        Alamat
        <input
          v-model.trim="isi.alamat"
          name="alamat"
          required
          maxlength="200"
          autocomplete="off"
        />
      </label>
      <label class="isian">
        Kecamatan
        <select v-model="isi.kecamatan" name="kecamatan" required>
          <option value="" disabled>Pilih kecamatan</option>
          <option v-for="nama in pilihanKecamatan" :key="nama">{{ nama }}</option>
          <option>Luar Surabaya</option>
        </select>
      </label>
      <label class="isian">
        Link Google Maps
        <input
          v-model.trim="isi.gmaps"
          name="gmaps"
          type="url"
          :required="!kafe"
          :pattern="POLA_GMAPS"
          title="Buka tempatnya di Google Maps, pilih Bagikan, lalu salin linknya."
          aria-describedby="bantuan-gmaps"
          maxlength="1000"
          autocomplete="off"
        />
        <small id="bantuan-gmaps">Di Google Maps, pilih Bagikan, lalu salin linknya.</small>
      </label>
      <label v-if="kafe" class="centang">
        <input v-model="tutup" name="tutup" type="checkbox" value="ya" />
        Tempat ini sudah tutup permanen
      </label>
      <label class="isian">
        Catatan (tidak wajib)
        <textarea v-model.trim="catatan" name="catatan" rows="3" maxlength="1000"></textarea>
      </label>
      <label class="isian">
        Nama atau kontakmu (tidak wajib)
        <input
          v-model.trim="pengirim"
          name="pengirim"
          maxlength="100"
          aria-describedby="bantuan-pengirim"
        />
        <small id="bantuan-pengirim">Hanya dilihat pengelola, tidak ditampilkan di web.</small>
      </label>

      <p v-if="pesan" class="pesan" role="alert">{{ pesan }}</p>
      <button type="submit" class="tombol" :disabled="status === 'mengirim'">
        {{ status === 'mengirim' ? 'Mengirim...' : 'Kirim usulan' }}
      </button>
    </form>
  </dialog>

  <button
    type="button"
    class="tombol pemicu"
    :class="{ terbuka }"
    @click="terbuka ? dialog?.close() : buka()"
  >
    <GambarKafe jenis="biji" />
    {{ terbuka ? 'Tutup form' : 'Tambah tempat' }}
  </button>
</template>

<style scoped>
dialog,
.pemicu {
  position: fixed;
  right: 20px;
  left: auto;
  z-index: 1;
  /* Sudut lancip di kanan bawah, tempat panel keluar dari tombolnya. */
  border-radius: 24px 24px 3px 24px;
  box-shadow: 0 8px 28px color-mix(in srgb, var(--kopi) 35%, transparent);
}

dialog {
  bottom: 140px;
  width: min(100% - 40px, 400px);
  max-height: calc(100dvh - 160px);
  padding: 20px 24px 24px;
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-color: var(--garis-kontrol) transparent;
  scrollbar-width: thin;
  border: 2px solid var(--kopi);
  background: var(--latar);
  color: var(--teks);
  opacity: 0;
  transform: translateY(24px) scale(0.6);
  transform-origin: 100% 100%;
  transition:
    opacity 0.2s ease-in,
    transform 0.2s ease-in,
    display 0.2s allow-discrete;
}

dialog[open] {
  opacity: 1;
  transform: none;
  transition:
    opacity 0.2s ease-out,
    transform 0.35s cubic-bezier(0.2, 1.3, 0.4, 1),
    display 0.35s allow-discrete;
}

@starting-style {
  dialog[open] {
    opacity: 0;
    transform: translateY(24px) scale(0.6);
  }
}

.pemicu {
  --kartu: var(--kopi);
  --tinta: var(--susu);

  /* Watermark Netlify memakai 64px terbawah di pojok ini. */
  bottom: 72px;
  gap: 8px;
  min-height: 56px;
  border: 2px solid var(--susu);
}

.pemicu svg {
  width: 28px;
  height: 28px;
  transition: transform 0.35s ease-out;
}

.pemicu.terbuka svg {
  transform: rotate(180deg);
}

/* Fokus judul dipindah lewat kode untuk pembaca layar, bukan tujuan Tab. */
h2 {
  margin-bottom: 8px;
}

h2:focus {
  outline: none;
}

form {
  display: grid;
  gap: 16px;
}

small {
  display: block;
  margin-top: 6px;
  color: var(--teks-redup);
  font-size: 0.8rem;
  font-weight: 400;
}

.centang {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}

.centang input {
  width: 20px;
  height: 20px;
  accent-color: var(--kopi);
  cursor: pointer;
}

.pesan {
  font-weight: 700;
}
</style>
