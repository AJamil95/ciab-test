<script setup lang="ts">
import { useAuth } from '@/composables/useAuth'
import router from '@/router'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const { logout } = useAuth()
const route = useRoute()

const currentYear = computed(() => new Date().getFullYear())
</script>

<template>
  <v-app>
    <v-app-bar elevation="2" color="primary" dark>
      <v-img
        src="/logo.png" 
        max-height="64"
        max-width="64"
        contain
        class="mr-3"
      />
      <v-app-bar-title>App</v-app-bar-title>
      <v-spacer />
      <v-btn variant="text" @click="logout">
        <v-icon start>mdi-logout</v-icon>
        Salir
      </v-btn>
    </v-app-bar>

    <v-navigation-drawer color="primary" permanent class="drawer-surface">
      <v-list nav>
        <v-list-item
          title="Perfil"
          prepend-icon="mdi-account-circle"
          :active="route.name === 'profile'"
          @click="router.push({ name: 'profile' })"
        />
        <v-list-item
          title="Información Personal"
          prepend-icon="mdi-account-tie"
          :active="route.name === 'personalInfo'"
          @click="router.push({ name: 'personalInfo' })"
        />
        <v-list-item
          title="Estudios"
          prepend-icon="mdi-book-account-outline"
          :active="route.name === 'advancedStudies'"
          @click="router.push({ name: 'advancedStudies' })"
        />
      </v-list>
    </v-navigation-drawer>

    <v-main style="min-height: 90vh; background-color: var(--color-support);">
      <v-container fluid class="app-surface">
        <router-view />
      </v-container>
    </v-main>

    <v-footer border class="justify-center" style="background-color: var(--color-support); color: var(--text-secondary);">
      <span class="text-caption">© {{ currentYear }} CIAB ORURO - Todos los derechos reservados | App versión (alfa) </span>
    </v-footer>
  </v-app>
</template>
