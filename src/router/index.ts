import { createRouter, createWebHistory } from 'vue-router'
import { cities } from '@/data/cities'
import BerandaView from '@/views/BerandaView.vue'
import KotaView from '@/views/KotaView.vue'
import TidakDitemukanView from '@/views/TidakDitemukanView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'beranda',
      component: BerandaView,
      beforeEnter: () => {
        const [kota, kotaLain] = cities
        if (!kota || kotaLain) return true
        return { name: 'kota', params: { provinsi: kota.provinsi, kota: kota.slug }, replace: true }
      },
    },
    {
      path: '/:provinsi/:kota',
      name: 'kota',
      component: KotaView,
      props: true,
      beforeEnter: (to) => {
        const ada = cities.some(
          ({ provinsi, slug }) => provinsi === to.params.provinsi && slug === to.params.kota,
        )
        if (ada) return true
        return {
          name: 'tidak-ditemukan',
          params: { pathMatch: to.path.slice(1).split('/') },
          replace: true,
        }
      },
    },
    { path: '/:pathMatch(.*)*', name: 'tidak-ditemukan', component: TidakDitemukanView },
  ],
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
})

export default router
