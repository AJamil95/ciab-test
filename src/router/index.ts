import { useAuth } from '@/composables/useAuth'
import AuthLayout from '@/layouts/AuthLayout.vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import AdvancedStudiesView from '@/views/dashboard/AdvancedStudiesView.vue'
import PerfilView from '@/views/dashboard/PerfilView.vue'
import PersonalInfoView from '@/views/dashboard/PersonalInfoView.vue'
import TaskView from '@/views/dashboard/TaskView.vue'
import { createRouter, createWebHashHistory, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/dashboard' },
  {
    path: '/auth',
    name: 'auth',
    meta: { requiresAuth: false },
    component: AuthLayout,
    children: [
      {
        path: 'login',
        name: 'login',
        component: LoginView,
      },
      {
        path: 'register',
        name: 'register',
        component: RegisterView,
      },
    ],
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    meta: { requiresAuth: true },
    component: DashboardLayout,
    children: [
      {
        path: 'profile',
        name: 'profile',
        component: PerfilView,
      },
      {
        path: 'personal-info',
        name: 'personalInfo',
        component: PersonalInfoView,
      },
      {
        path: 'advanced-studies',
        name: 'advancedStudies',
        component: AdvancedStudiesView,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

// Guard
router.beforeEach((to, from, next) => {
  const { isAuthentucated } = useAuth()

  if (to.meta.requiresAuth && !isAuthentucated.value) {
    next({ name: 'login' })
  } else if ((to.name === 'login' || to.name === 'register') && isAuthentucated.value) {
    next({ name: 'profile' })
  } else {
    next()
  }
})

export default router
