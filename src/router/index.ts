import { createRouter, createWebHistory } from 'vue-router'
import BerandaView from '@/views/BerandaView.vue'
import TidakDitemukanView from '@/views/TidakDitemukanView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'beranda', component: BerandaView },
    { path: '/jawa-timur/surabaya', redirect: '/' },
    { path: '/:pathMatch(.*)*', name: 'tidak-ditemukan', component: TidakDitemukanView },
  ],
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
})

export default router
