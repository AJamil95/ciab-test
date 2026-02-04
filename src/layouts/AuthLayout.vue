<script setup lang="ts">
import { computed } from 'vue';

const currentYear = computed(() => new Date().getFullYear())
</script>
<template>
  <v-app>
    <v-main class="" style="background-color: var(--color-support);">
      <v-container class="fill-height">
        <v-row align="center" justify="center">
          <RouterView />
        </v-row>
      </v-container>
    </v-main>
    <v-footer 
  border 
  class="justify-center pa-1"  
  style="background-color: var(--color-support); color: var(--text-secondary);"
>
  <span class="text-caption" style="font-size: 0.7rem;">  
    © {{ currentYear }} CIAB ORURO - Todos los derechos reservados | App versión (alfa)
  </span>
</v-footer>
  </v-app>
</template>
