<script setup lang="ts">
import { ref } from 'vue'

const root = document.documentElement
const gelap = ref(
  root.dataset.tema
    ? root.dataset.tema === 'gelap'
    : matchMedia('(prefers-color-scheme: dark)').matches,
)

function gantiTema() {
  gelap.value = !gelap.value
  const tema = gelap.value ? 'gelap' : 'terang'
  root.dataset.tema = tema
  try {
    localStorage.setItem('tema', tema)
  } catch {
    // Penyimpanan bisa diblokir browser; tema tetap berganti untuk sesi ini.
  }
}
</script>

<template>
  <header class="kepala">
    <RouterLink to="/" class="merek">
      <span class="logo" aria-hidden="true"></span>
      Sudut Kopi
    </RouterLink>
    <button type="button" class="tema" @click="gantiTema">
      {{ gelap ? 'Mode terang' : 'Mode gelap' }}
    </button>
  </header>

  <main>
    <RouterView v-slot="{ Component, route }">
      <Transition name="halaman" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>

  <footer class="kaki">
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
      Data © OpenStreetMap contributors (ODbL)
    </a>
    <a href="https://surabaya-cafe-api.vercel.app/" target="_blank" rel="noopener">
      Daftar kafe Surabaya: Surabaya Cafe API
    </a>
  </footer>
</template>

<style scoped>
.kepala,
main,
.kaki {
  width: 100%;
  max-width: 1120px;
  margin-inline: auto;
  padding-inline: 20px;
}

.kepala {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: 16px;
}

.merek {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.logo {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px 10px 10px 0;
  background: var(--kopi);
}

.logo::before {
  content: '';
  width: 17px;
  height: 17px;
  border: 3.5px solid var(--latar);
  border-radius: 50%;
}

.tema {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--garis);
  border-radius: var(--sudut-kecil);
  background: var(--permukaan);
  font-size: 0.875rem;
  font-weight: 600;
  transition: border-color 0.2s;
}

.tema:hover {
  border-color: var(--aksen);
}

main {
  min-height: calc(100svh - 160px);
  padding-block: 24px 64px;
}

.kaki {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  padding-block: 24px;
  border-top: 1px solid var(--garis);
  color: var(--teks-redup);
  font-size: 0.875rem;
}

.halaman-enter-active,
.halaman-leave-active {
  transition: opacity 0.18s;
}

.halaman-enter-from,
.halaman-leave-to {
  opacity: 0;
}
</style>
