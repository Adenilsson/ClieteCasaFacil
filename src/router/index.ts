import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { Role } from '@/types/api'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    guestOnly?: boolean
    roles?: Role[]
  }
}

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/',
      name: 'imoveis.lista',
      component: () => import('@/views/ImoveisListView.vue'),
    },
    {
      path: '/imoveis/novo',
      name: 'imoveis.novo',
      component: () => import('@/views/ImovelFormView.vue'),
      meta: { requiresAuth: true, roles: ['admin', 'corretor'] },
    },
    {
      path: '/imoveis/:id/editar',
      name: 'imoveis.editar',
      component: () => import('@/views/ImovelFormView.vue'),
      meta: { requiresAuth: true, roles: ['admin', 'corretor'] },
      props: true,
    },
    {
      path: '/imoveis/:id',
      name: 'imoveis.detalhe',
      component: () => import('@/views/ImovelDetailView.vue'),
      props: true,
    },
    {
      path: '/proprietarios',
      name: 'proprietarios.lista',
      component: () => import('@/views/ProprietariosListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/proprietarios/novo',
      name: 'proprietarios.novo',
      component: () => import('@/views/ProprietarioFormView.vue'),
      meta: { requiresAuth: true, roles: ['admin', 'corretor'] },
    },
    {
      path: '/proprietarios/:id/editar',
      name: 'proprietarios.editar',
      component: () => import('@/views/ProprietarioFormView.vue'),
      meta: { requiresAuth: true, roles: ['admin', 'corretor'] },
      props: true,
    },
    {
      path: '/usuarios',
      name: 'usuarios.lista',
      component: () => import('@/views/UsuariosListView.vue'),
      meta: { requiresAuth: true, roles: ['admin'] },
    },
    {
      path: '/usuarios/:id/editar',
      name: 'usuarios.editar',
      component: () => import('@/views/UsuarioEditView.vue'),
      meta: { requiresAuth: true },
      props: true,
    },
    {
      path: '/configuracoes',
      name: 'configuracoes',
      component: () => import('@/views/ConfiguracoesView.vue'),
      meta: { requiresAuth: true, roles: ['admin', 'corretor'] },
    },
    {
      path: '/admin/imoveis',
      name: 'admin.imoveis',
      component: () => import('@/views/AdminImoveisView.vue'),
      meta: { requiresAuth: true, roles: ['admin'] },
    },
    {
      path: '/admin/corretores',
      name: 'admin.corretores',
      component: () => import('@/views/AdminCorretoresView.vue'),
      meta: { requiresAuth: true, roles: ['admin'] },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/registro',
      name: 'registro',
      component: () => import('@/views/RegistroView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/403',
      name: 'proibido',
      component: () => import('@/views/ForbiddenView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'nao-encontrado',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.guestOnly && auth.autenticado) {
    return { name: 'imoveis.lista' }
  }

  if (to.meta.requiresAuth && !auth.autenticado) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  const role = auth.role
  if (to.meta.roles && (!role || !to.meta.roles.includes(role))) {
    return { name: 'proibido' }
  }

  return true
})

export default router
