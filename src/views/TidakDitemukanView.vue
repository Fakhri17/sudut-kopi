<template>
  <section class="kosong">
    <p class="kode" aria-hidden="true">404</p>
    <h1>Sudut ini belum ada</h1>
    <p>Halaman atau kota yang kamu cari tidak ditemukan.</p>
    <RouterLink to="/" class="tombol">Kembali ke beranda</RouterLink>
  </section>
</template>

<style scoped>
.kosong {
  display: grid;
  justify-items: center;
  gap: 16px;
  padding-block: 64px;
  text-align: center;
}

.kode {
  color: var(--kopi);
  font-size: clamp(5rem, 24vw, 10rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.05em;
}
</style>
