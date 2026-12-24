<template>
  <section class="kosong">
    <h1>Halaman tidak ditemukan</h1>
    <p>Halaman atau kota yang kamu cari tidak ada di Sudut Kopi.</p>
    <RouterLink to="/" class="tombol">Lihat daftar kafe</RouterLink>
  </section>
</template>

<style scoped>
.kosong {
  display: grid;
  justify-items: start;
  gap: 16px;
  padding-block: 64px;
}
</style>
