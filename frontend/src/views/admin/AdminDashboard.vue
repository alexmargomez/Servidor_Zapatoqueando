<template>
  <div class="space-y-6">
    <!-- Barra de Acción Ejecutiva -->
    <div class="bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 rounded-3xl p-5 sm:p-7 text-white shadow-xl border border-emerald-800/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div>
        <div class="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-[11px] font-extrabold text-amber-300 uppercase tracking-wider mb-2">
          <span>📈 Inteligencia Comercial B2B2C</span>
          <span>·</span>
          <span>Tiempo Real</span>
        </div>
        <h3 class="text-xl sm:text-2xl font-extrabold tracking-tight">Consola de Rendimiento Turístico y Comercial</h3>
        <p class="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl">
          Monitorea el embudo completo desde la exploración en el mapa hasta clics directos a WhatsApp, sellos del Pasaporte Turístico y senderos más recorridos.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          @click="fetchDashboard"
          type="button"
          :disabled="loading"
          class="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <span :class="{ 'animate-spin': loading }">🔄</span>
          <span>Actualizar</span>
        </button>
        <button
          @click="exportCsvReport"
          type="button"
          :disabled="!summary"
          class="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <span>📥</span>
          <span>Exportar Reporte B2B (.CSV)</span>
        </button>
      </div>
    </div>

    <div v-if="loading && !summary" class="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
      <div class="w-10 h-10 border-4 border-emerald-900 border-t-amber-400 rounded-full animate-spin mx-auto mb-3"></div>
      <p class="text-sm font-bold text-slate-500">Calculando analítica e indicadores B2B2C...</p>
    </div>

    <div v-else-if="errorMsg" class="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-rose-700 font-bold text-sm">
      {{ errorMsg }}
    </div>

    <template v-else-if="summary">
      <!-- 6 Tarjetas KPI Ejecutivas -->
      <div class="grid grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4">
        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Vistas Fichas</span>
            <span class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-sm">👁️</span>
          </div>
          <p class="text-2xl font-extrabold text-emerald-950 tabular-metrics">{{ summary.kpis.totalPlaceViews }}</p>
          <p class="text-[11px] text-slate-500 mt-1 font-medium">En {{ summary.kpis.totalPlaces }} lugares activos</p>
        </div>

        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-300/80 shadow-2xs">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">Leads WhatsApp</span>
            <span class="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center text-sm">💬</span>
          </div>
          <p class="text-2xl font-extrabold text-emerald-950 tabular-metrics">{{ summary.kpis.totalWhatsappClicks }}</p>
          <p class="text-[11px] text-emerald-700 mt-1 font-bold tabular-metrics">{{ summary.kpis.conversionViewToWhatsappPct }}% conversión</p>
        </div>

        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-amber-300/80 shadow-2xs">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">Sellos Pasaporte</span>
            <span class="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center text-sm">🛂</span>
          </div>
          <p class="text-2xl font-extrabold text-emerald-950 tabular-metrics">{{ summary.kpis.totalCheckins }}</p>
          <p class="text-[11px] text-amber-800 mt-1 font-bold tabular-metrics">{{ summary.kpis.conversionViewToCheckinPct }}% check-in</p>
        </div>

        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Aliados B2B</span>
            <span class="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center text-sm">🤝</span>
          </div>
          <p class="text-2xl font-extrabold text-emerald-950 tabular-metrics">{{ summary.kpis.partnerPlaces }}</p>
          <p class="text-[11px] text-slate-500 mt-1 font-medium">{{ summary.kpis.placesWithOffers }} con cupón activo</p>
        </div>

        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Uso Senderos</span>
            <span class="w-8 h-8 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center text-sm">🥾</span>
          </div>
          <p class="text-2xl font-extrabold text-emerald-950 tabular-metrics">{{ summary.kpis.totalRouteViews }}</p>
          <p class="text-[11px] text-slate-500 mt-1 font-medium tabular-metrics">{{ summary.kpis.totalRouteStarts }} inicios · {{ summary.kpis.totalRouteKm }} km</p>
        </div>

        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Cartelera Viva</span>
            <span class="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-sm">🎭</span>
          </div>
          <p class="text-2xl font-extrabold text-emerald-950 tabular-metrics">{{ summary.kpis.totalPosters }}</p>
          <p class="text-[11px] text-slate-500 mt-1 font-medium">{{ summary.kpis.totalEvents }} eventos culturales</p>
        </div>
      </div>

      <!-- Fila Media: Embudo de Conversión B2B2C + Rendimiento por Categoría -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Embudo de Conversión -->
        <div class="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <div>
                <h4 class="text-base sm:text-lg font-extrabold text-emerald-950">Embudo de Conversión Turista → Comercio</h4>
                <p class="text-xs text-slate-500">Flujo real de interacción acumulada en la plataforma</p>
              </div>
              <span class="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200">B2B2C Funnel</span>
            </div>

            <div class="space-y-4">
              <div
                v-for="(step, idx) in summary.funnel"
                :key="step.stage"
                class="bg-stone-50/90 rounded-2xl p-3.5 border border-slate-200/70"
              >
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-6 h-6 rounded-lg bg-emerald-950 text-amber-400 text-xs font-black flex items-center justify-center shrink-0">
                      {{ idx + 1 }}
                    </span>
                    <span class="font-extrabold text-xs sm:text-sm text-emerald-950 truncate">{{ step.label }}</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0 tabular-metrics">
                    <span class="text-sm sm:text-base font-black text-emerald-950">{{ step.count }}</span>
                    <span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {{ step.percentage }}%
                    </span>
                  </div>
                </div>
                <div class="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    :class="idx === 0 ? 'bg-emerald-900' : idx === 1 ? 'bg-emerald-700' : idx === 2 ? 'bg-amber-500' : 'bg-orange-500'"
                    :style="{ width: `${Math.max(step.count > 0 ? 6 : 0, Math.min(100, step.percentage))}%` }"
                  ></div>
                </div>
                <p class="text-[11px] text-slate-500 mt-1.5">{{ step.description }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Tráfico y Leads por Categoría -->
        <div class="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs flex flex-col">
          <div class="mb-4">
            <h4 class="text-base sm:text-lg font-extrabold text-emerald-950">Impacto por Categoría</h4>
            <p class="text-xs text-slate-500">Distribución de vistas, aliados y contactos comerciales</p>
          </div>

          <div v-if="summary.categoryBreakdown.length === 0" class="flex-1 flex items-center justify-center text-sm text-slate-400 py-8">
            Sin lugares registrados aún.
          </div>

          <div v-else class="space-y-3 flex-1">
            <div
              v-for="cat in summary.categoryBreakdown"
              :key="cat.category"
              class="p-3 rounded-2xl border border-slate-100 bg-stone-50/70"
            >
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: getCategoryColor(cat.category) }"></span>
                  <span class="font-extrabold text-xs sm:text-sm text-emerald-950 truncate">{{ cat.category }}</span>
                  <span class="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200 tabular-metrics">
                    {{ cat.placesCount }} sitios · {{ cat.partnersCount }} aliados
                  </span>
                </div>
              </div>
              <div class="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden mb-1.5">
                <div
                  class="h-full rounded-full"
                  :style="{
                    width: `${getCategoryBarWidth(cat)}%`,
                    backgroundColor: getCategoryColor(cat.category)
                  }"
                ></div>
              </div>
              <div class="flex items-center justify-between text-[11px] font-bold text-slate-600 tabular-metrics">
                <span>👁️ {{ cat.viewsCount }} vistas</span>
                <span class="text-emerald-800">💬 {{ cat.whatsappClicks }} WhatsApp</span>
                <span class="text-amber-800">🛂 {{ cat.checkinsCount }} sellos</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Fila Leaderboards: Top Ranking de Comercios y Top Ranking de Rutas -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <!-- Top Ranking de Comercios y Lugares -->
        <div class="xl:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col">
          <div class="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h4 class="text-base sm:text-lg font-extrabold text-emerald-950">🏆 Top Ranking de Comercios y Atractivos</h4>
              <p class="text-xs text-slate-500">Ordenado por índice de retorno comercial (Clics WhatsApp ×3 + Sellos ×2 + Vistas)</p>
            </div>
            <router-link
              to="/admin/places"
              class="text-xs font-extrabold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors shrink-0"
            >
              Gestionar lugares →
            </router-link>
          </div>

          <div v-if="summary.topPlaces.length === 0" class="p-8 text-center text-sm text-slate-400">
            Aún no hay lugares registrados para clasificar.
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-stone-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
                  <th class="py-3 px-4 font-extrabold">#</th>
                  <th class="py-3 px-4 font-extrabold">Comercio / Lugar</th>
                  <th class="py-3 px-3 font-extrabold text-center">👁️ Vistas</th>
                  <th class="py-3 px-3 font-extrabold text-center">💬 WhatsApp</th>
                  <th class="py-3 px-3 font-extrabold text-center">🛂 Sellos</th>
                  <th class="py-3 px-4 font-extrabold text-right">Conversión</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(item, index) in summary.topPlaces"
                  :key="item.id"
                  class="border-b border-slate-100 last:border-b-0 hover:bg-emerald-50/30 transition-colors"
                >
                  <td class="py-3 px-4 font-black text-xs tabular-metrics">
                    <span
                      :class="[
                        'w-6 h-6 rounded-full inline-flex items-center justify-center',
                        index === 0
                          ? 'bg-amber-400 text-emerald-950'
                          : index === 1
                            ? 'bg-slate-200 text-slate-800'
                            : index === 2
                              ? 'bg-orange-200 text-orange-950'
                              : 'text-slate-500'
                      ]"
                    >
                      {{ index + 1 }}
                    </span>
                  </td>
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <img :src="item.image_url || '/logo.png'" class="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100" />
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                          <span class="font-extrabold text-xs sm:text-sm text-emerald-950 truncate">{{ item.name }}</span>
                          <span v-if="item.is_partner" class="text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.2 rounded-full shrink-0">★ Aliado</span>
                        </div>
                        <div class="text-[11px] text-slate-500 truncate">
                          {{ item.offer_title ? `🎁 ${item.offer_title}` : item.category }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="py-3 px-3 text-center font-bold text-xs text-slate-700 tabular-metrics">{{ item.views_count }}</td>
                  <td class="py-3 px-3 text-center font-extrabold text-xs text-emerald-800 tabular-metrics">{{ item.whatsapp_clicks }}</td>
                  <td class="py-3 px-3 text-center font-extrabold text-xs text-amber-800 tabular-metrics">{{ item.checkins_count }}</td>
                  <td class="py-3 px-4 text-right tabular-metrics">
                    <span class="text-xs font-extrabold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200/70">
                      {{ item.conversion_pct }}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Top Ranking de Senderos y Rutas -->
        <div class="xl:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col">
          <div class="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h4 class="text-base sm:text-lg font-extrabold text-emerald-950">🥾 Top Ranking de Senderos</h4>
              <p class="text-xs text-slate-500">Rutas más exploradas y con mayor arrastre hacia comercios</p>
            </div>
            <router-link
              to="/admin/routes"
              class="text-xs font-extrabold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors shrink-0"
            >
              Ver senderos →
            </router-link>
          </div>

          <div v-if="summary.topRoutes.length === 0" class="p-8 text-center text-sm text-slate-400">
            Aún no hay senderos registrados.
          </div>

          <div v-else class="divide-y divide-slate-100">
            <div
              v-for="(ruta, index) in summary.topRoutes"
              :key="ruta.id"
              class="p-4 hover:bg-emerald-50/30 transition-colors flex items-center justify-between gap-3"
            >
              <div class="flex items-center gap-3 min-w-0">
                <span
                  :class="[
                    'w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-black shrink-0 tabular-metrics',
                    index === 0 ? 'bg-amber-400 text-emerald-950' : 'bg-slate-100 text-slate-700'
                  ]"
                >
                  {{ index + 1 }}
                </span>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: ruta.color }"></span>
                    <span class="font-extrabold text-xs sm:text-sm text-emerald-950 truncate">{{ ruta.name }}</span>
                    <span class="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-stone-100 text-slate-700 border border-slate-200">
                      {{ ruta.difficulty }}
                    </span>
                  </div>
                  <div class="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 tabular-metrics">
                    <span>📏 {{ ruta.distance_label }}</span>
                    <span>·</span>
                    <span class="text-amber-800 font-semibold">🍹 {{ ruta.nearby_partners_count }} aliados cerca</span>
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-2 shrink-0 tabular-metrics text-xs">
                <span class="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold" title="Veces trazada en el mapa">
                  👁️ {{ ruta.views_count }}
                </span>
                <span class="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-extrabold" title="Turistas que iniciaron guía hacia el sendero">
                  🟢 {{ ruta.starts_count }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Radar de Prospección B2B: Lugares sin vincular con tráfico -->
      <div v-if="summary.unclaimedOpportunities.length > 0" class="bg-amber-50/80 rounded-3xl p-5 sm:p-6 border border-amber-300/80">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h4 class="text-base font-extrabold text-emerald-950 flex items-center gap-2">
              <span>💡 Radar de Prospección B2B (Lugares Aún No Aliados)</span>
            </h4>
            <p class="text-xs text-slate-600">
              Estos establecimientos ya reciben atención de turistas en el mapa pero aún no tienen membresía aliada ni cupón activo.
            </p>
          </div>
          <router-link
            to="/admin/places"
            class="self-start sm:self-auto bg-emerald-950 hover:bg-emerald-900 text-amber-400 text-xs font-extrabold px-4 py-2 rounded-xl transition-colors"
          >
            Convertir en Aliado B2B →
          </router-link>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-for="opp in summary.unclaimedOpportunities"
            :key="opp.id"
            class="bg-white rounded-2xl p-3.5 border border-amber-200/90 shadow-2xs flex items-center justify-between gap-3"
          >
            <div class="min-w-0">
              <div class="font-extrabold text-xs sm:text-sm text-emerald-950 truncate">{{ opp.name }}</div>
              <div class="text-[11px] text-slate-500 truncate">{{ opp.category }} {{ opp.formatted_address ? `· ${opp.formatted_address}` : '' }}</div>
            </div>
            <div class="text-right shrink-0 tabular-metrics">
              <div class="text-xs font-extrabold text-emerald-900">👁️ {{ opp.views_count }}</div>
              <div class="text-[10px] font-bold text-amber-800">🛂 {{ opp.checkins_count }} sellos</div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { apiFetch } from '../../utils/api'

const summary = ref(null)
const loading = ref(true)
const errorMsg = ref('')

const categoryColors = {
  'Hospedajes': '#3b82f6',
  'Restaurantes': '#f97316',
  'CafeBar': '#8b5cf6',
  'Fuentes de soda': '#06b6d4',
  'Lugares turísticos': '#ec4899',
  'Puntos de interés': '#64748b'
}

const getCategoryColor = (cat) => categoryColors[cat] || '#059669'

const getCategoryBarWidth = (cat) => {
  if (!summary.value?.categoryBreakdown?.length) return 0
  const maxScore = Math.max(
    1,
    ...summary.value.categoryBreakdown.map(c => c.viewsCount + c.whatsappClicks * 2 + c.placesCount)
  )
  const score = cat.viewsCount + cat.whatsappClicks * 2 + cat.placesCount
  return Math.max(8, Math.round((score / maxScore) * 100))
}

const fetchDashboard = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await apiFetch('/api/dashboard/summary')
    if (!res.ok) {
      throw new Error('No se pudo cargar el resumen ejecutivo.')
    }
    const json = await res.json()
    summary.value = json.data
  } catch (err) {
    errorMsg.value = err?.message || 'Error de conexión al consultar métricas.'
  } finally {
    loading.value = false
  }
}

const exportCsvReport = () => {
  if (!summary.value) return
  const rows = [
    ['Ranking', 'Nombre', 'Categoria', 'Aliado_B2B', 'Beneficio_Activo', 'Vistas', 'Clics_WhatsApp', 'Sellos_Pasaporte', 'Conversion_Pct']
  ]
  summary.value.topPlaces.forEach((p, idx) => {
    rows.push([
      idx + 1,
      `"${String(p.name || '').replace(/"/g, '""')}"`,
      `"${String(p.category || '').replace(/"/g, '""')}"`,
      p.is_partner ? 'SI' : 'NO',
      `"${String(p.offer_title || '').replace(/"/g, '""')}"`,
      p.views_count,
      p.whatsapp_clicks,
      p.checkins_count,
      `${p.conversion_pct}%`
    ])
  })

  const csvContent = '\uFEFF' + rows.map(r => r.join(',')).join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `reporte-b2b-zapatoqueando-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

onMounted(() => {
  fetchDashboard()
})
</script>
