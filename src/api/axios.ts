import { useAlert } from '@/composables/useAlert'
import { ENV } from '@/config/env'
import router from '@/router'
import { useAuthStore } from '@/stores/auth.store'
import axios from 'axios'
import axiosRetry from 'axios-retry'

const api = axios.create({
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  baseURL: ENV.API_URL,
})

// Interceptor para añadir el token si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

api.interceptors.response.use(
  (response) => response, 
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();  
      const { open } = useAlert();       
      authStore.logout();                
      router.push({ name: 'login' });    
      open('Sesión expirada. Por favor, inicia sesión nuevamente.', 'warning');
    }
    return Promise.reject(error);  
  }
);

axiosRetry(api, {
  retries: 3,
  retryDelay: (retryCount: number) => retryCount * 1000,
  retryCondition: (error: any) => {
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      error.code === 'ECONNABORTED' ||
      (error.response?.status >= 500 && error.response?.status !== 401)
    )
  },
})

export default api
