<template>
  <header class="kepala">
    <RouterLink to="/" class="merek">
      <span class="logo" aria-hidden="true"></span>
      Sudut Kopi
    </RouterLink>
  </header>

  <main>
    <RouterView v-slot="{ Component, route }">
      <Transition name="halaman" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>

  <!-- Di akhir body, supaya footer tetap di bawah daftar statis dari seo.ts. -->
  <Teleport to="body">
    <footer class="kaki">
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
        Data © OpenStreetMap contributors (ODbL)
      </a>
      <a href="https://surabaya-cafe-api.vercel.app/" target="_blank" rel="noopener">
        Daftar kafe Surabaya: Surabaya Cafe API
      </a>
    </footer>
  </Teleport>
</template>

<style scoped>
.kepala,
main,
.kaki {
  padding-inline: var(--tepi);
}

.kepala {
  padding-block: 16px;
  background: var(--kopi);
  color: var(--susu);
}

.kepala :focus-visible {
  outline-color: var(--susu);
}

.merek {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font-size: 1.1rem;
  font-family: var(--font-judul);
  font-weight: 700;
  letter-spacing: -0.01em;
  text-decoration: none;
}

.logo {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px 10px 10px 0;
  background: var(--susu);
}

.logo::before {
  content: '';
  width: 17px;
  height: 17px;
  border: 3.5px solid var(--kopi);
  border-radius: 50%;
}

main {
  min-height: calc(100svh - 160px);
  padding-bottom: 64px;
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

/* Memberi tempat untuk tombol "Tambah tempat" yang mengambang di kanan bawah. */
@media (max-width: 860px) {
  .kaki {
    padding-bottom: 144px;
  }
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
