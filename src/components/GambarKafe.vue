<script setup lang="ts">
import type { Jenis } from '@/data/jenis'

defineProps<{ jenis: Jenis }>()
</script>

<template>
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <template v-if="jenis === 'biji'">
      <ellipse class="isi" cx="50" cy="50" rx="34" ry="47" />
      <path class="celah" d="M53 1C34 24 68 40 50 58 38 71 43 86 48 99" />
    </template>

    <template v-else-if="jenis === 'cangkir'">
      <circle class="garis" cx="50" cy="50" r="47" />
      <path class="gagang" d="M72 28 85 15" />
      <circle class="isi" cx="50" cy="50" r="33" />
      <circle class="celah tipis" cx="50" cy="50" r="27" />
      <path
        class="busa"
        d="M50 68C38 58 33 52 33 45c0-10 13-12 17-3 4-9 17-7 17 3 0 7-5 13-17 23z"
      />
    </template>

    <template v-else>
      <circle class="garis" cx="60" cy="50" r="37" />
      <circle class="isi" cx="60" cy="50" r="25" />
      <path class="garis" d="M4 14v18q0 8 7 8t7-8V14M11 14v72" />
    </template>
  </svg>
</template>

<style scoped>
.isi {
  fill: var(--tinta);
}

.busa {
  fill: var(--kartu);
}

.garis,
.gagang,
.celah {
  fill: none;
  stroke: var(--tinta);
  stroke-width: 4;
  stroke-linecap: round;
}

.gagang {
  stroke-width: 11;
}

.celah {
  stroke: var(--kartu);
  stroke-width: 6;
}

.tipis {
  stroke-width: 2;
}
</style>
