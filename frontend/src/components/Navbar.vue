<template>
  <!-- BARRA SUPERIOR: Consola de Plataforma en Desktop / Píldora Limpia en Móvil -->
  <header
    class="fixed top-0 left-0 right-0 z-[1015] pointer-events-none"
  >
    <!-- DESKTOP: Topbar de Plataforma Acoplada (Estilo Airbnb / AllTrails) -->
    <div class="hidden md:flex h-16 bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-2xs px-5 items-center justify-between pointer-events-auto">
      <!-- Marca -->
      <router-link
        to="/"
        @click="activateMapMode"
        class="flex items-center gap-3 group cursor-pointer shrink-0"
      >
        <img src="/logo.png" alt="Zapatoqueando Logo" class="h-10 w-10 object-contain rounded-xl bg-emerald-50/70 p-1 border border-emerald-950/10 transition-transform duration-200 group-hover:scale-105" />
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-lg font-extrabold tracking-tight text-emerald-950 leading-none">ZAPATOQUEANDO</h1>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-950 text-amber-400">Plataforma</span>
          </div>
          <span class="block text-[10px] font-bold uppercase tracking-widest text-emerald-700/85 mt-0.5">Zapatoca · Clima de Seda</span>
        </div>
      </router-link>

      <!-- Selector Central de Módulos -->
      <nav class="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-slate-200/80">
        <router-link
          to="/"
          exact-active-class="bg-emerald-950 text-white shadow-xs"
          class="font-extrabold text-xs lg:text-sm px-4 py-2 rounded-xl transition-all duration-200 hover:text-emerald-950 text-slate-600 flex items-center gap-1.5"
        >
          <span>🧭</span>
          <span>Explorar & Mapa</span>
        </router-link>

        <router-link
          to="/rutas"
          active-class="bg-emerald-950 text-white shadow-xs"
          class="font-extrabold text-xs lg:text-sm px-4 py-2 rounded-xl transition-all duration-200 hover:text-emerald-950 text-slate-600 flex items-center gap-1.5"
        >
          <span>🥾</span>
          <span>Senderos</span>
        </router-link>

        <router-link
          to="/eventos"
          active-class="bg-emerald-950 text-white shadow-xs"
          class="font-extrabold text-xs lg:text-sm px-4 py-2 rounded-xl transition-all duration-200 hover:text-emerald-950 text-slate-600 flex items-center gap-1.5"
        >
          <span>🎭</span>
          <span>Agenda Cultural</span>
        </router-link>
      </nav>

      <!-- Acciones de Plataforma -->
      <div class="flex items-center gap-2 shrink-0">
        <button
          @click="openPassport"
          type="button"
          class="font-extrabold text-xs px-3.5 py-2 rounded-xl transition-all duration-200 bg-emerald-950 hover:bg-emerald-900 text-amber-400 flex items-center gap-1.5 cursor-pointer shadow-2xs"
          title="Abrir mi Pasaporte Turístico de Zapatoca"
        >
          <span>🛂 Pasaporte</span>
          <span class="bg-amber-400 text-emerald-950 px-1.5 py-0.2 rounded-full text-[10px] font-black tabular-metrics">{{ stampsCount }}</span>
        </button>

        <button
          @click="openPartnerApply"
          type="button"
          class="font-extrabold text-xs px-3 py-2 rounded-xl transition-all duration-200 bg-amber-100/90 hover:bg-amber-300 text-emerald-950 border border-amber-300 flex items-center gap-1.5 cursor-pointer"
          title="Vincular restaurante, hotel o comercio aliado"
        >
          <span>🏪 Vincular Negocio</span>
        </button>

        <router-link
          v-if="!isStandalone"
          to="/descargar"
          class="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold py-2 px-3.5 rounded-xl shadow-2xs transition-all duration-200 text-xs flex items-center gap-1.5"
          title="Instalar Web-App a pantalla completa"
        >
          <span>📲</span>
          <span class="hidden xl:inline">Instalar App</span>
        </router-link>

        <router-link
          :to="isLoggedIn ? '/admin/dashboard' : '/admin/login'"
          class="text-emerald-950/80 hover:text-emerald-950 bg-stone-100 hover:bg-slate-200/80 border border-slate-200 px-3 py-2 rounded-xl transition-all duration-200 text-xs font-extrabold flex items-center gap-1"
          :title="isLoggedIn ? 'Ir al Centro de Mando' : 'Acceso Administrativo'"
        >
          <span>{{ isLoggedIn ? '📊 Admin' : '🔐' }}</span>
        </router-link>
      </div>
    </div>

    <!-- MÓVIL: Barra Superior Ultraligera de Estado (Sin menú hamburguesa web) -->
    <div
      style="padding-top: max(0.5rem, env(safe-area-inset-top, 0.5rem));"
      class="md:hidden px-2.5 pb-1.5 flex items-center justify-between gap-2"
    >
      <router-link
        to="/"
        @click="activateMapMode"
        class="flex items-center gap-2 pointer-events-auto bg-white/95 backdrop-blur-xl pl-2 pr-3 py-1 rounded-full shadow-[0_6px_20px_rgba(5,46,22,0.14)] border border-white/90"
      >
        <img src="/logo.png" alt="Zapatoqueando" class="h-6 w-6 object-contain" />
        <span class="text-xs font-extrabold tracking-tight text-emerald-950">ZAPATOQUEANDO</span>
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
      </router-link>

      <div class="flex items-center gap-1.5 pointer-events-auto">
        <button
          @click="openPartnerApply"
          type="button"
          class="bg-amber-100/95 hover:bg-amber-200 text-emerald-950 border border-amber-300 px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-xs cursor-pointer flex items-center gap-1"
        >
          <span>🏪</span>
          <span>Aliados</span>
        </button>
        <router-link
          v-if="!isStandalone"
          to="/descargar"
          class="bg-emerald-950 text-amber-400 px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-xs flex items-center gap-1"
          title="Instalar App"
        >
          <span>📲</span>
          <span>App</span>
        </router-link>
        <router-link
          :to="isLoggedIn ? '/admin/dashboard' : '/admin/login'"
          class="bg-white/95 backdrop-blur-xl text-emerald-950 border border-slate-200/80 w-7 h-7 rounded-full shadow-xs flex items-center justify-center text-xs"
          :title="isLoggedIn ? 'Dashboard Admin' : 'Acceso Admin'"
        >
          <span>{{ isLoggedIn ? '📊' : '🔐' }}</span>
        </router-link>
      </div>
    </div>
  </header>

  <!-- MÓVIL: Barra de Navegación Inferior Nativa (App Bottom Dock) -->
  <nav
    style="padding-bottom: env(safe-area-inset-bottom, 0px);"
    class="md:hidden fixed bottom-0 left-0 right-0 z-[1020] bg-white/96 backdrop-blur-2xl border-t border-slate-200/90 shadow-[0_-8px_26px_rgba(5,46,22,0.12)] pointer-events-auto"
  >
    <div class="grid grid-cols-5 h-[60px] px-1">
      <!-- 1. Mapa -->
      <button
        @click="activateMapMode"
        type="button"
        :class="[
          'flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer relative',
          route.path === '/' && !isMobileExplorerOpen ? 'text-emerald-950 font-extrabold' : 'text-slate-400 font-semibold'
        ]"
      >
        <span
          v-if="route.path === '/' && !isMobileExplorerOpen"
          class="absolute top-0 w-7 h-0.5 rounded-full bg-emerald-900"
        ></span>
        <span class="text-base leading-none">🗺️</span>
        <span class="text-[10px] leading-tight">Mapa</span>
      </button>

      <!-- 2. Explorar (Bandeja Interactiva) -->
      <button
        @click="toggleMobileExplorer"
        type="button"
        :class="[
          'flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer relative',
          route.path === '/' && isMobileExplorerOpen ? 'text-emerald-950 font-extrabold' : 'text-slate-400 font-semibold'
        ]"
      >
        <span
          v-if="route.path === '/' && isMobileExplorerOpen"
          class="absolute top-0 w-7 h-0.5 rounded-full bg-amber-500"
        ></span>
        <span class="text-base leading-none">🧭</span>
        <span class="text-[10px] leading-tight">Explorar</span>
      </button>

      <!-- 3. Senderos -->
      <router-link
        to="/rutas"
        @click="isMobileExplorerOpen = false"
        :class="[
          'flex flex-col items-center justify-center gap-0.5 transition-colors relative',
          route.path === '/rutas' ? 'text-emerald-950 font-extrabold' : 'text-slate-400 font-semibold'
        ]"
      >
        <span
          v-if="route.path === '/rutas'"
          class="absolute top-0 w-7 h-0.5 rounded-full bg-emerald-900"
        ></span>
        <span class="text-base leading-none">🥾</span>
        <span class="text-[10px] leading-tight">Senderos</span>
      </router-link>

      <!-- 4. Pasaporte -->
      <button
        @click="openPassport"
        type="button"
        class="flex flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-emerald-950 font-bold transition-colors cursor-pointer relative"
      >
        <div class="relative">
          <span class="text-base leading-none">🛂</span>
          <span
            class="absolute -top-1.5 -right-3 bg-amber-400 text-emerald-950 text-[9px] font-black px-1.5 rounded-full border border-white tabular-metrics"
          >
            {{ stampsCount }}
          </span>
        </div>
        <span class="text-[10px] leading-tight">Pasaporte</span>
      </button>

      <!-- 5. Agenda -->
      <router-link
        to="/eventos"
        @click="isMobileExplorerOpen = false"
        :class="[
          'flex flex-col items-center justify-center gap-0.5 transition-colors relative',
          route.path === '/eventos' ? 'text-emerald-950 font-extrabold' : 'text-slate-400 font-semibold'
        ]"
      >
        <span
          v-if="route.path === '/eventos'"
          class="absolute top-0 w-7 h-0.5 rounded-full bg-emerald-900"
        ></span>
        <span class="text-base leading-none">🎭</span>
        <span class="text-[10px] leading-tight">Agenda</span>
      </router-link>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const stampsCount = ref(0)
const isMobileExplorerOpen = ref(false)
const isStandalone = ref(false)

const refreshStampsCount = () => {
  try {
    const raw = localStorage.getItem('zapatoqueando_passport_v1')
    const arr = raw ? JSON.parse(raw) : []
    stampsCount.value = Array.isArray(arr) ? arr.length : 0
  } catch {
    stampsCount.value = 0
  }
}

const syncMobileExplorerState = (e) => {
  isMobileExplorerOpen.value = Boolean(e?.detail?.open)
}

const checkStandaloneMode = () => {
  const standaloneMedia = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches
  isStandalone.value = Boolean(standaloneMedia || window.navigator.standalone)
}

const activateMapMode = () => {
  isMobileExplorerOpen.value = false
  if (route.path !== '/') {
    router.push('/').then(() => {
      window.dispatchEvent(new CustomEvent('mobile-explorer-set', { detail: { open: false } }))
    })
  } else {
    window.dispatchEvent(new CustomEvent('mobile-explorer-set', { detail: { open: false } }))
  }
}

const toggleMobileExplorer = () => {
  const nextState = route.path !== '/' ? true : !isMobileExplorerOpen.value
  isMobileExplorerOpen.value = nextState
  if (route.path !== '/') {
    router.push('/').then(() => {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('mobile-explorer-set', { detail: { open: true } }))
      }, 80)
    })
  } else {
    window.dispatchEvent(new CustomEvent('mobile-explorer-set', { detail: { open: nextState } }))
  }
}

const openPassport = () => {
  isMobileExplorerOpen.value = false
  window.dispatchEvent(new CustomEvent('mobile-explorer-set', { detail: { open: false } }))
  if (route.path !== '/') {
    router.push('/').then(() => {
      setTimeout(() => window.dispatchEvent(new CustomEvent('open-passport-modal')), 100)
    })
  } else {
    window.dispatchEvent(new CustomEvent('open-passport-modal'))
  }
}

const openPartnerApply = () => {
  isMobileExplorerOpen.value = false
  window.dispatchEvent(new CustomEvent('mobile-explorer-set', { detail: { open: false } }))
  if (route.path !== '/') {
    router.push('/').then(() => {
      setTimeout(() => window.dispatchEvent(new CustomEvent('open-partner-apply-modal')), 100)
    })
  } else {
    window.dispatchEvent(new CustomEvent('open-partner-apply-modal'))
  }
}

const isLoggedIn = computed(() => {
  route.fullPath
  return Boolean(localStorage.getItem('admin_token'))
})

onMounted(() => {
  refreshStampsCount()
  checkStandaloneMode()
  window.addEventListener('passport-updated', refreshStampsCount)
  window.addEventListener('mobile-explorer-changed', syncMobileExplorerState)
  window.addEventListener('pwa-installed', checkStandaloneMode)
})

onBeforeUnmount(() => {
  window.removeEventListener('passport-updated', refreshStampsCount)
  window.removeEventListener('mobile-explorer-changed', syncMobileExplorerState)
  window.removeEventListener('pwa-installed', checkStandaloneMode)
})
</script>

