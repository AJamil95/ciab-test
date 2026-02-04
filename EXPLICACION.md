# Explicación de la Aplicación y Pasos para Implementar CRUD de Tareas

## Funcionamiento Actual de la Aplicación

Esta es una aplicación Vue 3 con TypeScript, construida con Vite, que consume una API REST para autenticación y gestión de tareas. Utiliza Vuetify para la UI, Pinia para el estado global, Vue Router para navegación, y Axios para las peticiones HTTP. La autenticación (login y registro) ya está implementada y protegida con guards de ruta.

### Estructura y Propósito de Cada Componente en `src/`

- **`api/axios.ts`**: Configuración de Axios con base URL, timeout, headers, y interceptores para añadir el token JWT automáticamente en cada petición y manejar errores globales.

- **`components/global/GlobalSnackbar.vue`**: Componente global para mostrar notificaciones (snackbars) usando Vuetify. Se integra en `App.vue` para alerts en toda la app.

- **`composables/`**:
  - `useAlert.ts`: Hook para manejar el estado de alerts globales (mensaje, tipo, mostrar/ocultar).
  - `useAuth.ts`: Hook para autenticación (login, logout, estado de autenticación). Usa el store de auth y servicios.
  - `useDataTable.ts`: Hook genérico para data tables server-side. Maneja carga de datos, búsqueda con debounce, paginación, y refresh. Espera un servicio que retorne `{ data: T[], total: number }`.
  - `useRequest.ts`: Hook para manejar loading y errores en peticiones HTTP. Envuelve llamadas a API en try/catch.

- **`config/env.ts`**: Configuración de variables de entorno (API_URL, APP_NAME, etc.) con validación.

- **`interfaces/`**:
  - `auth.interface.ts`: Interfaces para autenticación (Credentials, User, Login, etc.).
  - `datatable.interface.ts`: Interfaces para data tables server-side (ParamsDataTable, DataTableServerOptions).

- **`layouts/`**:
  - `AuthLayout.vue`: Layout para páginas de auth (login/register). Usa `<router-view />` para renderizar hijos.
  - `DashboardLayout.vue`: Layout principal del dashboard con app-bar (logout), navigation drawer (Perfil, Tareas), main content, y footer.

- **`plugins/vuetify.ts`**: Configuración de Vuetify con componentes, directivas, iconos MDI, y estilos.

- **`router/index.ts`**: Configuración de rutas con Vue Router. Rutas protegidas para dashboard, guard que redirige basado en autenticación.

- **`services/auth.service.ts`**: Servicio para autenticación (register, login). Hace peticiones POST a `/users` y `/login`.

- **`stores/auth.store.ts`**: Store de Pinia para auth. Maneja token y user en localStorage, computed para `isAuthenticated`.

- **`tools/rules.ts`**: Reglas de validación para formularios (required, minLength, matchPassword).

- **`views/`**:
  - `NotFound.vue`: Vista para rutas no encontradas (no usada en router actual).
  - `auth/LoginView.vue` y `RegisterView.vue`: Vistas para login y registro, usando `useAuth`.
  - `dashboard/PerfilView.vue`: Vista de perfil (no implementada en detalle).
  - `TaskView.vue`: Vista para gestión de tareas. Actualmente básica: título, botón "Agregar Tarea", campo de búsqueda. Lista para implementar data table.

## Pasos para Implementar CRUD de Tareas

Basado en el patrón existente (auth con servicio, store, composables), sigue estos pasos para implementar CRUD completo de tareas con data table server-side. La API devuelve un objeto con `total`, `page`, `pages`, y `data` como array de tareas. Cada tarea tiene `id`, `name`, y `done`. Solo se ingresa el nombre al crear/editar, y el estado `done` se cambia mediante toggle.

### 1. Crear Interface para Task

En `src/interfaces/task.interface.ts`:

```typescript
export interface Task {
  id: number
  name: string
  done: boolean
}

export interface CreateTask {
  name: string
}

export interface UpdateTask {
  name?: string
  done?: boolean
}
```

### 2. Crear Servicio de Tareas

En `src/services/task.service.ts`:

```typescript
import api from '@/api/axios'
import type { Task, CreateTask, UpdateTask, ParamsDataTable } from '@/interfaces'

export const TaskService = {
  // Obtener tareas con parámetros de paginación y búsqueda
  async getTasks(
    params: ParamsDataTable,
  ): Promise<{ total: number; page: number; pages: number; data: Task[] }> {
    const { data } = await api.get('/tasks', { params })
    return data // La API retorna { total, page, pages, data: Task[] }
  },

  // Crear una nueva tarea
  async createTask(payload: CreateTask): Promise<Task> {
    const { data } = await api.post('/tasks', payload)
    return data
  },

  // Actualizar una tarea existente
  async updateTask(id: number, payload: UpdateTask): Promise<Task> {
    const { data } = await api.put(`/tasks/${id}`, payload)
    return data
  },

  // Eliminar una tarea
  async deleteTask(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`)
  },
}
```

### 3. Crear Composable para Tareas

En `src/composables/useTask.ts`:

```typescript
import { TaskService } from '@/services/task.service'
import { useRequest } from './useRequest'
import { useAlert } from './useAlert'
import type { CreateTask, UpdateTask, Task } from '@/interfaces'

export function useTask() {
  const { loading, error, run } = useRequest()
  const { open } = useAlert()

  // Crear una nueva tarea
  const createTask = async (payload: CreateTask): Promise<Task | null> => {
    try {
      const task = await run(() => TaskService.createTask(payload))
      open('Tarea creada', 'success')
      return task
    } catch {
      open(error.value ?? 'Error al crear tarea', 'error')
      return null
    }
  }

  // Actualizar una tarea
  const updateTask = async (id: number, payload: UpdateTask): Promise<Task | null> => {
    try {
      const task = await run(() => TaskService.updateTask(id, payload))
      open('Tarea actualizada', 'success')
      return task
    } catch {
      open(error.value ?? 'Error al actualizar tarea', 'error')
      return null
    }
  }

  // Eliminar una tarea
  const deleteTask = async (id: number): Promise<boolean> => {
    try {
      await run(() => TaskService.deleteTask(id))
      open('Tarea eliminada', 'success')
      return true
    } catch {
      open(error.value ?? 'Error al eliminar tarea', 'error')
      return false
    }
  }

  return {
    loading,
    createTask,
    updateTask,
    deleteTask,
  }
}
```

### 4. Actualizar TaskView.vue para Data Table y CRUD

Reemplaza el contenido de `src/views/dashboard/TaskView.vue`:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDataTable } from '@/composables/useDataTable'
import { useTask } from '@/composables/useTask'
import { TaskService } from '@/services/task.service'
import type { Task, CreateTask, UpdateTask } from '@/interfaces'

// Usar el hook de data table para manejar la lista de tareas
const { items, totalItems, loading, search, itemsPerPage, loadItems, refresh } = useDataTable<Task>(
  TaskService.getTasks,
)
const { createTask, updateTask, deleteTask } = useTask()

// Estado para el diálogo de crear/editar
const dialog = ref(false)
const editingTask = ref<Task | null>(null)
const form = ref<CreateTask | UpdateTask>({ name: '' })

// Cabeceras para la tabla
const headers = [
  { title: 'Nombre', key: 'name' },
  { title: 'Estado', key: 'done' },
  { title: 'Acciones', key: 'actions', sortable: false },
]

// Opciones de la tabla (paginación, búsqueda, orden)
const options = ref({
  page: 1,
  itemsPerPage: 5,
  search: '',
  sortBy: [{ key: 'name', order: 'asc' }],
})

// Función para cargar datos
const loadData = () => {
  loadItems({
    page: options.value.page,
    limit: options.value.itemsPerPage,
    search: options.value.search,
    orderBy: options.value.sortBy[0]?.key,
    orderDir: options.value.sortBy[0]?.order,
  })
}

// Abrir diálogo para nueva tarea
const newTask = () => {
  editingTask.value = null
  form.value = { name: '' }
  dialog.value = true
}

// Abrir diálogo para editar tarea
const editTask = (task: Task) => {
  editingTask.value = task
  form.value = { name: task.name }
  dialog.value = true
}

// Guardar tarea (crear o actualizar)
const saveTask = async () => {
  if (editingTask.value) {
    const updated = await updateTask(editingTask.value.id, form.value as UpdateTask)
    if (updated) refresh()
  } else {
    const created = await createTask(form.value as CreateTask)
    if (created) refresh()
  }
  dialog.value = false
}

// Confirmar eliminación
const confirmDelete = async (task: Task) => {
  if (confirm(`¿Eliminar tarea "${task.name}"?`)) {
    const deleted = await deleteTask(task.id)
    if (deleted) refresh()
  }
}

// Cambiar estado de tarea
const toggleDone = async (task: Task) => {
  await updateTask(task.id, { done: !task.done })
  refresh()
}
</script>

<template>
  <v-card flat>
    <template #title>
      <div class="d-flex align-center justify-space-between w-100">
        <span class="text-h6">Gestión de tareas</span>
        <v-btn color="primary" @click="newTask">
          <v-icon icon="mdi-plus" />
          Agregar Tarea
        </v-btn>
      </div>
    </template>

    <v-card-text>
      <v-data-table-server
        v-model:items-per-page="itemsPerPage"
        v-model:search="search"
        v-model:options="options"
        :headers="headers"
        :items="items"
        :items-length="totalItems"
        :loading="loading"
        @update:options="loadData"
      >
        <template #item.done="{ item }">
          <v-checkbox :model-value="item.done" @update:model-value="() => toggleDone(item)" />
        </template>
        <template #item.actions="{ item }">
          <v-btn icon="mdi-pencil" size="small" @click="editTask(item)" />
          <v-btn icon="mdi-delete" size="small" color="error" @click="confirmDelete(item)" />
        </template>
      </v-data-table-server>
    </v-card-text>
  </v-card>

  <v-dialog v-model="dialog" max-width="500">
    <v-card>
      <v-card-title>{{ editingTask ? 'Editar Tarea' : 'Nueva Tarea' }}</v-card-title>
      <v-card-text>
        <v-text-field v-model="form.name" label="Nombre" required />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="dialog = false">Cancelar</v-btn>
        <v-btn color="primary" @click="saveTask">Guardar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
```

### 5. Actualizar Interfaces en datatable.interface.ts si es necesario

Asegúrate de que `ParamsDataTable` incluya `done?: boolean | null` para filtrar por estado.

### 6. Probar y Ajustar

- Ejecuta `npm run dev` y ve a `/dashboard/tasks`.
- Verifica que la API responda correctamente a las peticiones.
- Ajusta validaciones en el form si usas `rules` de `tools/rules.ts`.
- Si necesitas store para tareas, crea uno similar a `auth.store.ts`, pero `useDataTable` ya maneja el estado de la lista.

Esto implementa CRUD completo: listar con paginación/búsqueda server-side, crear, editar, eliminar, y toggle de estado.</content>
<parameter name="filePath">e:\PROJECTS\VUE\diplomado-proyecto-vue\EXPLICACION.md
