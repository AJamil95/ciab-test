import type { Credentials, Login, ResponseLogin } from '@/interfaces/auth.interface'
import { useRequest } from './useRequest'
import { AutheService } from '@/services/auth.service'
import { useAlert } from './useAlert'
import router from '@/router'
import { useAuthStore } from '@/stores/auth.store'
import { computed } from 'vue'

export function useAuth() {
  const { loading, error, run } = useRequest()
  const authStore = useAuthStore()
  const { open } = useAlert()

  const isAuthentucated = computed(() => authStore.isAuthenticated)
  const user = computed(() => authStore.user)

  const login = async (payload: Credentials) => {
    // Modo local para pruebas: credenciales hardcodeadas
    const LOCAL_AUTH_ENABLED = true
    const localUsers: Array<{ username: string; password: string }> = [
      { username: 'admin', password: 'Admin123+' },
    ]

    if (LOCAL_AUTH_ENABLED) {
      const found = localUsers.find(
        (u) => u.username === payload.username && u.password === payload.password,
      )

      if (found) {
        const login: Login = {
          token: 'local-token',
          user: {
            username: payload.username,
          },
        }

        authStore.login(login)
        router.push({ name: 'profile' })
        open('Bienvenido ' + payload.username + ' (modo local)', 'success')
        return
      }

      // Si no coincide con usuario local, mostrar error en vez de llamar a la API
      open('Credenciales inválidas (modo local)', 'error')
      return
    }

    try {
      const response: ResponseLogin = await run(() => AutheService.login(payload))

      const login: Login = {
        token: response.token,
        user: {
          username: payload.username,
        },
      }

      // Guardar en store
      authStore.login(login)
      router.push({ name: 'profile' })
      open('Bienvenido ' + payload.username, 'success')
    } catch {
      open(error.value ?? 'Error al iniciar sesión', 'error')
    }
  }

  const logout = () => {
    authStore.logout()
    router.push({ name: 'login' })
  }

  return {
    loading,
    error,
    isAuthentucated,
    user,
    login,
    logout
  }
}
