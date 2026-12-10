<template>
  <div class="space-y-6">
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <p class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Total Reels / Agenda</p>
          <p class="text-2xl font-extrabold text-emerald-950 mt-1 tabular-metrics">{{ posters.length }}</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-900 flex items-center justify-center text-xl">📱</div>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <p class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Eventos Culturales</p>
          <p class="text-2xl font-extrabold text-emerald-950 mt-1 tabular-metrics">{{ posters.filter(p => p.type === 'event').length }}</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-xl">🎉</div>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <p class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Vistas en Feed</p>
          <p class="text-2xl font-extrabold text-emerald-950 mt-1 tabular-metrics">{{ totalViews }}</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center text-xl">👁️</div>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-rose-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <p class="text-xs font-extrabold uppercase tracking-wider text-rose-600">Me Interesa (Likes)</p>
          <p class="text-2xl font-extrabold text-emerald-950 mt-1 tabular-metrics">{{ totalLikes }}</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl">❤️</div>
      </div>
    </div>

    <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-white p-6 rounded-2xl shadow-2xs border border-slate-200/80">
      <div>
        <h3 class="text-lg font-extrabold text-emerald-950">Agenda Cultural & Reels Verticales</h3>
        <p class="text-xs sm:text-sm text-slate-500">Publica videos cortos verticales (.MP4 / .WEBM) o afiches que los turistas exploran estilo TikTok.</p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por título o fecha..."
          class="px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-slate-300 rounded-xl outline-none focus:border-emerald-700 focus:bg-white text-emerald-950 font-medium"
        />
        <select
          v-model="typeFilter"
          class="px-3 py-2 text-xs sm:text-sm bg-stone-50 border border-slate-300 rounded-xl outline-none focus:border-emerald-700 text-emerald-950 font-bold"
        >
          <option value="all">Todos los tipos</option>
          <option value="event">🎉 Eventos</option>
          <option value="business">⭐ Destacados</option>
        </select>
        <button
          @click="openModal()"
          type="button"
          class="bg-emerald-950 hover:bg-emerald-900 text-white font-extrabold py-2.5 px-5 rounded-xl shadow-sm transition-colors flex items-center gap-2 cursor-pointer text-xs sm:text-sm"
        >
          <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"></path></svg>
          <span>Nuevo Reel / Evento</span>
        </button>
      </div>
    </div>

    <div class="bg-white rounded-2xl shadow-2xs border border-slate-200/80 overflow-x-auto">
      <div v-if="loading" class="p-8 text-center text-slate-500 font-medium">Cargando agenda...</div>
      <table v-else class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-stone-50 border-b border-slate-200/80 text-slate-500 text-xs uppercase tracking-wider">
            <th class="p-4 font-extrabold">Reel / Media</th>
            <th class="p-4 font-extrabold">Título y Fecha</th>
            <th class="p-4 font-extrabold hidden lg:table-cell">Lugar Vinculado</th>
            <th class="p-4 font-extrabold text-center">Tipo</th>
            <th class="p-4 font-extrabold text-center">Interacción</th>
            <th class="p-4 font-extrabold text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="poster in filteredPosters" :key="poster.id" class="border-b border-slate-100 hover:bg-emerald-50/30 transition-colors">
            <td class="p-4">
              <div class="w-12 h-16 rounded-xl overflow-hidden shadow-xs bg-slate-900 border border-slate-200 relative">
                <video
                  v-if="isVideoUrl(poster.imageurl || poster.image_url)"
                  :src="poster.imageurl || poster.image_url || undefined"
                  muted
                  playsinline
                  preload="metadata"
                  class="w-full h-full object-cover"
                ></video>
                <img
                  v-else
                  :src="poster.imageurl || poster.image_url || '/hero-bg.jpeg'"
                  :alt="poster.title"
                  class="w-full h-full object-cover"
                />
                <span
                  v-if="isVideoUrl(poster.imageurl || poster.image_url)"
                  class="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] font-black px-1 rounded"
                >
                  ▶
                </span>
              </div>
            </td>
            <td class="p-4">
              <div class="font-extrabold text-emerald-950">{{ poster.title }}</div>
              <div v-if="poster.event_date" class="text-xs font-bold text-amber-700 mt-0.5">📅 {{ poster.event_date }}</div>
              <div class="text-xs text-slate-500 max-w-xs truncate mt-0.5">{{ poster.description }}</div>
            </td>
            <td class="p-4 hidden lg:table-cell text-xs font-bold text-slate-600">
              <span v-if="getPlaceName(poster.linked_place_id)" class="inline-flex items-center gap-1 bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200/70">
                📍 {{ getPlaceName(poster.linked_place_id) }}
              </span>
              <span v-else class="text-slate-400">Automático</span>
            </td>
            <td class="p-4 text-center">
              <span class="px-3 py-1 rounded-full text-xs font-extrabold whitespace-nowrap" :class="poster.type === 'event' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'">
                {{ poster.type === 'event' ? '🎉 Evento' : '⭐ Destacado' }}
              </span>
            </td>
            <td class="p-4 text-center tabular-metrics">
              <div class="inline-flex items-center gap-1.5 text-xs font-bold">
                <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700" title="Reproducciones / Vistas">👁️ {{ poster.views_count || 0 }}</span>
                <span class="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700" title="Me interesa">❤️ {{ poster.likes_count || 0 }}</span>
              </div>
            </td>
            <td class="p-4 text-right space-x-2 whitespace-nowrap">
              <button @click="openModal(poster)" type="button" class="text-emerald-800 hover:text-emerald-950 font-bold text-xs px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer">Editar</button>
              <button @click="deleteItem(poster.id)" type="button" class="text-rose-600 hover:text-rose-800 font-bold text-xs px-3 py-1.5 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer">Eliminar</button>
            </td>
          </tr>
          <tr v-if="filteredPosters.length === 0">
            <td colspan="6" class="p-8 text-center text-slate-500 font-medium">No hay publicaciones que coincidan con el filtro.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
        <div class="bg-stone-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h3 class="text-lg font-extrabold text-emerald-950">{{ form.id ? 'Editar Reel / Evento' : 'Nuevo Reel / Evento' }}</h3>
            <p class="text-xs text-slate-500">Admite videos verticales cortos (.MP4, .WEBM) o fotografías/afiches.</p>
          </div>
          <button @click="showModal = false" type="button" class="text-slate-400 hover:text-slate-600 cursor-pointer">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <form @submit.prevent="saveItem" class="p-5 md:p-6 max-h-[82vh] overflow-y-auto">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div class="md:col-span-7 space-y-3.5">
              <div>
                <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1">Título del Evento o Reel</label>
                <input v-model="form.title" type="text" required placeholder="Ej: Festival de la Cidra y el Café" class="w-full px-3.5 py-2.5 bg-stone-50 border border-slate-300 focus:border-emerald-700 focus:bg-white rounded-xl outline-none text-emerald-950 font-semibold text-sm">
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1">Tipo</label>
                  <select v-model="form.type" required class="w-full px-3 py-2.5 bg-stone-50 border border-slate-300 focus:border-emerald-700 rounded-xl outline-none font-bold text-emerald-950 text-xs sm:text-sm">
                    <option value="event">🎉 Evento Cultural</option>
                    <option value="business">⭐ Destacado Comercial</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1">Fecha / Horario (Opcional)</label>
                  <input v-model="form.event_date" type="text" placeholder="Ej: Sáb 7:00 PM · Parque" class="w-full px-3 py-2.5 bg-stone-50 border border-slate-300 focus:border-emerald-700 focus:bg-white rounded-xl outline-none text-emerald-950 text-xs sm:text-sm font-medium">
                </div>
              </div>

              <div>
                <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1">Lugar o Comercio Vinculado en el Mapa</label>
                <select v-model="form.linked_place_id" class="w-full px-3.5 py-2.5 bg-stone-50 border border-slate-300 focus:border-emerald-700 rounded-xl outline-none text-xs sm:text-sm font-semibold text-emerald-950">
                  <option :value="null">📍 Detección automática / Centro de Zapatoca</option>
                  <option v-for="pl in places" :key="pl.place_id" :value="Number(pl.place_id)">
                    {{ pl.is_partner ? '★ ' : '' }}{{ pl.name }} ({{ pl.category }})
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1">Descripción / Programa</label>
                <textarea v-model="form.description" rows="3" placeholder="Describe qué encontrarán los visitantes..." class="w-full px-3.5 py-2.5 bg-stone-50 border border-slate-300 focus:border-emerald-700 focus:bg-white rounded-xl outline-none text-emerald-950 text-sm"></textarea>
              </div>

              <div>
                <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1">Subir Video Corto (.MP4/.WEBM) o Imagen</label>
                <div class="flex gap-2 items-center mb-2">
                  <input
                    type="file"
                    @change="handleMediaUpload"
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                    class="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-emerald-950 file:text-amber-400 hover:file:bg-emerald-900 outline-none cursor-pointer"
                  />
                  <span v-if="uploadingImage" class="animate-spin h-5 w-5 border-2 border-emerald-700 border-t-transparent rounded-full shrink-0"></span>
                </div>
                <input v-model="form.imageUrl" type="text" required class="w-full px-3.5 py-2 bg-stone-50 border border-slate-300 focus:border-emerald-700 focus:bg-white rounded-xl outline-none text-xs text-slate-700" placeholder="https://... o sube un video/foto arriba">
              </div>
            </div>

            <div class="md:col-span-5 flex flex-col items-center justify-center">
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">Vista Previa Formato Reel (9:16)</span>
              <div class="w-48 aspect-[9/16] rounded-3xl overflow-hidden bg-black border-4 border-slate-900 shadow-xl relative flex items-center justify-center">
                <template v-if="form.imageUrl">
                  <video
                    v-if="isVideoUrl(form.imageUrl)"
                    :src="form.imageUrl"
                    autoplay
                    loop
                    muted
                    playsinline
                    class="w-full h-full object-cover"
                  ></video>
                  <img v-else :src="form.imageUrl" alt="Preview" class="w-full h-full object-cover" />
                </template>
                <div v-else class="text-white/40 text-xs font-bold text-center px-4">
                  Sube un video o foto vertical para previsualizar
                </div>

                <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/45 to-transparent text-white">
                  <span class="text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full bg-amber-400 text-emerald-950">
                    {{ form.type === 'business' ? '⭐ Destacado' : '🎉 Evento' }}
                  </span>
                  <div v-if="form.event_date" class="text-[9px] text-amber-300 font-bold mt-1 truncate">📅 {{ form.event_date }}</div>
                  <div class="text-xs font-extrabold leading-tight mt-0.5 line-clamp-2">{{ form.title || 'Título del Reel' }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-4 mt-5 flex justify-end gap-3 border-t border-slate-100">
            <button type="button" @click="showModal = false" class="px-4 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors cursor-pointer text-sm">Cancelar</button>
            <button type="submit" :disabled="saving || uploadingImage" class="bg-emerald-950 hover:bg-emerald-900 disabled:opacity-50 text-white font-extrabold py-2.5 px-6 rounded-xl shadow-sm transition-colors flex items-center cursor-pointer text-sm">
              <span v-if="saving" class="animate-spin h-4 w-4 border-2 border-amber-400 border-t-transparent rounded-full mr-2"></span>
              Publicar en Feed
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { apiFetch } from '../../utils/api'
import type { PlaceItem, PosterItem } from '../../types/models'

interface PosterFormState {
  id: number | null
  title: string
  description: string
  imageUrl: string
  type: string
  event_date: string
  linked_place_id: number | null
}

const posters = ref<PosterItem[]>([])
const places = ref<PlaceItem[]>([])
const loading = ref(true)
const saving = ref(false)
const uploadingImage = ref(false)
const showModal = ref(false)
const searchQuery = ref('')
const typeFilter = ref('all')

const form = ref<PosterFormState>({
  id: null,
  title: '',
  description: '',
  imageUrl: '',
  type: 'event',
  event_date: '',
  linked_place_id: null
})

const isVideoUrl = (url?: string | null): boolean => {
  const clean = String(url || '').split('?')[0].trim().toLowerCase()
  return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov')
}

const getPlaceName = (placeId?: number | string | null): string => {
  if (!placeId) return ''
  const found = places.value.find(p => String(p.place_id) === String(placeId))
  return found ? found.name : ''
}

const totalViews = computed(() => posters.value.reduce((acc, p) => acc + Number(p.views_count || 0), 0))
const totalLikes = computed(() => posters.value.reduce((acc, p) => acc + Number(p.likes_count || 0), 0))

const filteredPosters = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return posters.value.filter(p => {
    const matchesType = typeFilter.value === 'all' || (p.type || 'event') === typeFilter.value
    const matchesQuery =
      !q ||
      Boolean(p.title && p.title.toLowerCase().includes(q)) ||
      Boolean(p.description && p.description.toLowerCase().includes(q)) ||
      Boolean(p.event_date && p.event_date.toLowerCase().includes(q))
    return matchesType && matchesQuery
  })
})

const loadData = async () => {
  try {
    loading.value = true
    const [postersRes, placesRes] = await Promise.all([
      apiFetch('/api/posters'),
      apiFetch('/api/places').catch(() => null)
    ])
    const data: { data?: PosterItem[] } = await postersRes.json()
    posters.value = data.data || []

    if (placesRes && placesRes.ok) {
      const placesJson: { data?: PlaceItem[] } = await placesRes.json().catch(() => ({}))
      places.value = Array.isArray(placesJson.data) ? placesJson.data : []
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const openModal = (item: PosterItem | null = null) => {
  if (item) {
    form.value = {
      id: item.id,
      title: item.title,
      description: item.description || '',
      imageUrl: item.imageurl || item.image_url || '',
      type: item.type || 'event',
      event_date: item.event_date || '',
      linked_place_id: item.linked_place_id ? Number(item.linked_place_id) : null
    }
  } else {
    form.value = {
      id: null,
      title: '',
      description: '',
      imageUrl: '',
      type: 'event',
      event_date: '',
      linked_place_id: null
    }
  }
  showModal.value = true
}

const saveItem = async () => {
  try {
    saving.value = true
    const url = form.value.id ? `/api/posters/${form.value.id}` : '/api/posters'
    const method = form.value.id ? 'PUT' : 'POST'

    const res = await apiFetch(url, {
      method,
      body: JSON.stringify(form.value)
    })
    if (!res.ok) {
      const errData: { error?: string } = await res.json().catch(() => ({}))
      throw new Error(errData.error || 'Error al guardar')
    }

    showModal.value = false
    loadData()
  } catch (err) {
    alert(err instanceof Error ? err.message : 'Error al guardar')
  } finally {
    saving.value = false
  }
}

const handleMediaUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('image', file)

  try {
    uploadingImage.value = true
    const response = await apiFetch('/api/upload', {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      const errJson: { error?: string } = await response.json().catch(() => ({}))
      throw new Error(errJson.error || 'Error al subir archivo multimedia')
    }

    const data: { imageUrl: string } = await response.json()
    form.value.imageUrl = data.imageUrl
  } catch (error) {
    alert(error instanceof Error ? error.message : 'Error al subir el archivo. Acepta fotos o videos MP4/WEBM de hasta 35MB.')
  } finally {
    uploadingImage.value = false
  }
}

const deleteItem = async (id: number) => {
  if (!confirm('¿Estás seguro de eliminar esta publicación de la agenda?')) return
  try {
    const res = await apiFetch(`/api/posters/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Error al eliminar')
    loadData()
  } catch {
    alert('Error al eliminar')
  }
}

onMounted(() => {
  loadData()
})
</script>
