<template>
  <div class="fixed inset-0 z-[2000] flex justify-end md:items-center md:justify-center pointer-events-none">
    <!-- Backdrop oscuro -->
    <div
      class="absolute inset-0 bg-emerald-950/60 backdrop-blur-sm pointer-events-auto transition-opacity"
      @click="close"
    ></div>

    <!-- Contenedor Principal -->
    <div
      class="relative w-full h-full md:w-[88vw] md:max-w-4xl md:h-auto md:max-h-[90vh] bg-white md:rounded-3xl shadow-2xl flex flex-col pointer-events-auto transition-transform overflow-hidden border border-white/50"
    >
      <!-- Botón Cerrar Flotante -->
      <button
        @click="close"
        type="button"
        class="absolute top-4 right-4 z-30 bg-white/90 hover:bg-rose-50 hover:text-rose-600 text-slate-700 backdrop-blur-md p-2.5 rounded-full shadow-md transition-colors focus:outline-none cursor-pointer"
        title="Cerrar"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>

      <!-- Contenido de Instalación PWA -->
      <div class="flex-1 overflow-y-auto flex flex-col md:flex-row bg-stone-50 pb-20 md:pb-0">
        <div class="flex-1 p-6 sm:p-10 md:p-12 flex flex-col justify-center items-center md:items-start text-center md:text-left">
          <div class="inline-flex items-center gap-2 bg-emerald-100 text-emerald-900 text-xs font-extrabold px-3 py-1 rounded-full mb-4">
            <span>📲</span>
            <span>Web-App Oficial a Pantalla Completa</span>
          </div>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-emerald-950 tracking-tight mb-3 leading-tight">
            Instala la App de Zapatoqueando en 1 toque
          </h2>
          <p class="text-slate-600 text-sm md:text-base mb-6 max-w-md leading-relaxed">
            Ábrela desde el ícono de tu celular a <strong>pantalla completa sin barras del navegador</strong>, con GPS en tiempo real, Pasaporte Turístico y mapa de carga instantánea.
          </p>

          <!-- Píldoras de Valor Real -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full mb-6 text-left">
            <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div class="text-base mb-1">📱</div>
              <div class="text-xs font-extrabold text-emerald-950">Sin Barras Web</div>
              <div class="text-[11px] text-slate-500">100% pantalla nativa</div>
            </div>
            <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div class="text-base mb-1">🛰️</div>
              <div class="text-xs font-extrabold text-emerald-950">Caché Cartográfica</div>
              <div class="text-[11px] text-slate-500">Guarda teselas visitadas</div>
            </div>
            <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div class="text-base mb-1">⚡</div>
              <div class="text-xs font-extrabold text-emerald-950">Cero Peso Extra</div>
              <div class="text-[11px] text-slate-500">Instala en 2 segundos</div>
            </div>
          </div>

          <!-- Estado: Ya Instalada -->
          <div
            v-if="isStandaloneInstalled"
            class="w-full bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 flex items-center gap-3 text-left"
          >
            <span class="text-2xl">✅</span>
            <div>
              <div class="text-sm font-extrabold text-emerald-950">¡Zapatoqueando ya está activa como App en tu dispositivo!</div>
              <div class="text-xs text-emerald-800 mt-0.5">Estás disfrutando la experiencia a pantalla completa.</div>
            </div>
          </div>

          <!-- Botón Nativo 1-Clic (Android / Chrome / Edge / Desktop) -->
          <div v-else class="w-full space-y-3">
            <button
              v-if="canPromptInstall"
              @click="installPwaNow"
              type="button"
              class="w-full flex items-center justify-center gap-3 bg-emerald-950 hover:bg-emerald-900 text-amber-400 font-extrabold py-4 px-6 rounded-2xl transition-all shadow-lg hover:-translate-y-0.5 cursor-pointer text-sm sm:text-base"
            >
              <span>📲 Instalar Aplicación Ahora</span>
            </button>

            <!-- Guía directa para iPhone / Safari o navegadores sin prompt automático -->
            <div class="bg-white border border-slate-200/90 rounded-2xl p-4 text-left space-y-2.5 w-full shadow-2xs">
              <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                <span>🍎 / 🤖 Instalación directa desde tu navegador</span>
              </div>
              <ol class="text-xs text-slate-600 space-y-1.5 font-medium">
                <li class="flex items-start gap-2">
                  <span class="w-5 h-5 rounded-full bg-emerald-950 text-amber-400 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">1</span>
                  <span>En <strong>iPhone (Safari)</strong> toca el botón <strong>Compartir (⬆️)</strong> abajo; en <strong>Android (Chrome)</strong> toca el menú <strong>⋮</strong> arriba a la derecha.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="w-5 h-5 rounded-full bg-emerald-950 text-amber-400 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">2</span>
                  <span>Selecciona <strong>"Instalar aplicación"</strong> o <strong>"Agregar a pantalla de inicio"</strong>.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="w-5 h-5 rounded-full bg-emerald-950 text-amber-400 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">3</span>
                  <span>Ábrela desde tu pantalla principal para usar el mapa a pantalla completa sin barras web.</span>
                </li>
              </ol>
            </div>
          </div>

          <transition name="fade">
            <div v-if="storeNotice" class="mt-4 bg-amber-50 border border-amber-300 text-emerald-950 text-xs font-semibold px-4 py-3 rounded-xl w-full text-left">
              {{ storeNotice }}
            </div>
          </transition>
        </div>

        <!-- Derecha: Mockup Esmeralda Clima de Seda -->
        <div class="hidden md:flex w-[360px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 items-center justify-center p-10 relative overflow-hidden shrink-0">
          <div class="absolute w-64 h-64 bg-amber-400/20 rounded-full blur-3xl -top-10 -right-10"></div>
          <div class="absolute w-64 h-64 bg-emerald-400/20 rounded-full blur-3xl bottom-10 left-10"></div>
          <div class="w-56 h-[430px] bg-slate-950 rounded-[2.75rem] border-[7px] border-emerald-950/90 shadow-2xl relative flex flex-col justify-between overflow-hidden z-10 p-4">
            <img src="/hero-bg.jpeg" alt="App Preview" class="w-full h-full object-cover absolute inset-0 opacity-75" />
            <div class="absolute inset-0 bg-gradient-to-t from-emerald-950/95 via-emerald-950/30 to-transparent"></div>

            <div class="relative z-10 flex items-center gap-2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full self-start shadow-md">
              <img src="/logo.png" alt="Logo" class="w-5 h-5 object-contain" />
              <span class="text-[10px] font-extrabold text-emerald-950">ZAPATOQUEANDO</span>
            </div>

            <div class="relative z-10 space-y-2.5">
              <div class="bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-lg border border-white/60">
                <div class="text-[10px] font-extrabold uppercase text-emerald-700">🥾 App Fullscreen</div>
                <div class="text-xs font-extrabold text-emerald-950">Pasaporte + Senderos GPS</div>
                <div class="flex items-center gap-2 mt-1 text-[10px] font-bold text-slate-600 tabular-metrics">
                  <span class="bg-emerald-100 text-emerald-900 px-1.5 py-0.5 rounded">🎁 Beneficios</span>
                  <span>🧭 Sin barra web</span>
                </div>
              </div>
              <div class="text-white font-extrabold text-sm text-center drop-shadow-sm">
                Plataforma Oficial Zapatoca
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const storeNotice = ref('')
const canPromptInstall = ref(false)
const isStandaloneInstalled = ref(false)

const syncInstallState = () => {
  canPromptInstall.value = Boolean(window.__zapatoqueandoInstallPrompt)
  const standaloneMedia = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches
  const iosStandalone = Boolean(window.navigator.standalone)
  isStandaloneInstalled.value = standaloneMedia || iosStandalone
}

const installPwaNow = async () => {
  const promptEvent = window.__zapatoqueandoInstallPrompt
  if (!promptEvent) return
  promptEvent.prompt()
  const choice = await promptEvent.userChoice.catch(() => null)
  if (choice && choice.outcome === 'accepted') {
    window.__zapatoqueandoInstallPrompt = null
    canPromptInstall.value = false
    storeNotice.value = '¡Excelente! Zapatoqueando se está agregando a la pantalla principal de tu dispositivo.'
  }
}

const onInstalled = () => {
  isStandaloneInstalled.value = true
  canPromptInstall.value = false
  storeNotice.value = '¡Aplicación instalada exitosamente!'
}

const close = () => {
  router.push('/')
}

onMounted(() => {
  syncInstallState()
  window.addEventListener('pwa-install-available', syncInstallState)
  window.addEventListener('pwa-installed', onInstalled)
})

onBeforeUnmount(() => {
  window.removeEventListener('pwa-install-available', syncInstallState)
  window.removeEventListener('pwa-installed', onInstalled)
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
