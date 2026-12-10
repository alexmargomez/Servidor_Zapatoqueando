<template>
  <div class="relative w-full h-screen h-dvh overflow-hidden bg-slate-100">
    <div id="osm-map" class="absolute inset-0 w-full h-full z-0" @click="isSearchFocused = false"></div>

    <aside
      :class="[
        'hidden md:flex fixed top-16 bottom-0 left-0 z-[1008] bg-stone-50/97 backdrop-blur-2xl border-r border-slate-200/90 shadow-[10px_0_32px_rgba(5,46,22,0.10)] flex-col transition-all duration-300',
        isDesktopExplorerOpen ? 'w-[390px] xl:w-[420px]' : 'w-0 border-r-0'
      ]"
    >
      <button
        @click="toggleDesktopExplorer"
        type="button"
        :title="isDesktopExplorerOpen ? 'Ocultar panel explorador y ver mapa completo' : 'Abrir panel explorador'"
        class="absolute top-4 -right-10 z-20 bg-white hover:bg-emerald-50 text-emerald-950 border border-slate-200/90 border-l-0 rounded-r-xl shadow-md w-10 h-11 flex items-center justify-center cursor-pointer transition-colors"
      >
        <span class="text-xs font-black">{{ isDesktopExplorerOpen ? '◀' : '🧭' }}</span>
      </button>

      <div v-show="isDesktopExplorerOpen" class="flex flex-col h-full w-full overflow-hidden">
        <div class="p-3.5 bg-white border-b border-slate-200/80 space-y-2.5 shrink-0">
          <div class="relative">
            <div class="bg-stone-100/90 rounded-2xl border border-slate-200/90 flex items-center px-3.5 py-2 transition-all focus-within:bg-white focus-within:border-emerald-700 focus-within:ring-2 ring-emerald-700/15">
              <svg class="w-4 h-4 text-emerald-800/70 mr-2.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              <input
                v-model="searchQuery"
                @focus="isSearchFocused = true"
                @input="onSearchInput"
                type="text"
                placeholder="Buscar hoteles, cafés, atractivos..."
                class="bg-transparent border-none outline-none w-full text-emerald-950 font-semibold placeholder-slate-400 text-sm"
              />
              <button
                v-if="hasActiveFilter"
                @click="clearFilters"
                type="button"
                title="Limpiar filtros"
                class="text-slate-400 hover:text-rose-600 p-1 rounded-full hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <button
              @click="toggleBenefitsFilter"
              type="button"
              :class="[
                'px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-1 cursor-pointer border',
                onlyWithBenefits
                  ? 'bg-amber-400 text-emerald-950 border-amber-500 shadow-xs'
                  : 'bg-amber-50 text-emerald-950 hover:bg-amber-100 border-amber-300/80'
              ]"
            >
              <span>🎁 Beneficios</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded-full tabular-metrics bg-emerald-950 text-amber-300">{{ partnerBenefitsCount }}</span>
            </button>

            <button
              @click="showPlansPicker = !showPlansPicker"
              type="button"
              :class="[
                'px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-1 cursor-pointer border',
                activeCuratedPlanId
                  ? 'bg-emerald-950 text-amber-400 border-emerald-900 shadow-xs'
                  : 'bg-stone-50 text-emerald-950 hover:bg-emerald-50 border-slate-200'
              ]"
            >
              <span>✨ {{ activeCuratedPlan ? activeCuratedPlan.shortTitle : 'Planes 1 Clic' }}</span>
            </button>

            <button
              @click="toggleShowAllTrails"
              type="button"
              :class="[
                'px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-1 cursor-pointer border',
                showAllTrails
                  ? 'bg-emerald-950 text-amber-400 border-emerald-900 shadow-xs'
                  : 'bg-stone-50 text-emerald-950 hover:bg-emerald-50 border-slate-200'
              ]"
            >
              <span>🥾 Senderos</span>
            </button>

            <button
              v-if="savedPlaceIds.length > 0"
              @click="toggleOnlySavedPlan"
              type="button"
              :class="[
                'px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-1 cursor-pointer border',
                onlySavedPlan
                  ? 'bg-amber-400 text-emerald-950 border-amber-500 shadow-xs'
                  : 'bg-stone-50 text-emerald-950 hover:bg-amber-50 border-amber-300'
              ]"
            >
              <span>⭐ Mi Plan ({{ savedPlaceIds.length }})</span>
            </button>
          </div>

          <div class="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-0.5">
            <button
              v-for="cat in categories"
              :key="'desk-cat-' + cat.name"
              @click="toggleCategory(cat.name)"
              type="button"
              :class="[
                'shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all whitespace-nowrap flex items-center gap-1 cursor-pointer border',
                activeCategories.includes(cat.name)
                  ? 'bg-emerald-950 text-white border-emerald-900'
                  : 'bg-stone-50 text-slate-600 hover:bg-slate-100 border-slate-200/80'
              ]"
            >
              <span class="w-2 h-2 rounded-full shrink-0" :style="{ backgroundColor: cat.color }"></span>
              <span>{{ cat.icon }} {{ cat.name }}</span>
            </button>
          </div>

          <div v-if="showPlansPicker" class="bg-stone-50 rounded-2xl border border-slate-200 p-2.5 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-extrabold text-emerald-950">🧭 Recorridos sugeridos en 1 clic</span>
              <button @click="showPlansPicker = false" type="button" class="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer">✕</button>
            </div>
            <div class="grid grid-cols-1 gap-1.5">
              <button
                v-for="plan in curatedPlans"
                :key="'desk-plan-' + plan.id"
                type="button"
                @click="selectCuratedPlan(plan.id)"
                :class="[
                  'text-left p-2 rounded-xl border transition-all cursor-pointer flex items-start gap-2',
                  activeCuratedPlanId === plan.id
                    ? 'bg-emerald-950 text-white border-emerald-900'
                    : 'bg-white hover:bg-amber-50/70 text-emerald-950 border-slate-200/80'
                ]"
              >
                <span class="text-sm leading-none mt-0.5">{{ plan.icon }}</span>
                <div class="min-w-0">
                  <div class="text-xs font-extrabold leading-tight">{{ plan.title }}</div>
                  <div :class="['text-[10px] mt-0.5 leading-snug', activeCuratedPlanId === plan.id ? 'text-amber-300' : 'text-slate-500']">{{ plan.subtitle }}</div>
                </div>
              </button>
            </div>
          </div>

          <div v-if="activeGuide" class="bg-emerald-950 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-between gap-2 border border-amber-400/50">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-5 h-5 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center text-[11px] font-black shrink-0">🧭</span>
              <span class="truncate font-extrabold text-xs">{{ activeGuide.targetName }}</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="bg-white/15 text-amber-300 px-1.5 py-0.5 rounded text-[10px] font-extrabold tabular-metrics">{{ activeGuide.distanceLabel }} · ~{{ activeGuide.walkingMinutes }}m</span>
              <button @click="clearGuideLine" type="button" class="text-slate-300 hover:text-rose-400 font-bold px-1 cursor-pointer">✕</button>
            </div>
          </div>

          <div v-if="activeRouteBanner" class="bg-amber-50/80 text-emerald-950 text-xs font-bold rounded-xl overflow-hidden border border-amber-300">
            <div v-if="activeRouteBanner.difficulty_breakdown && activeRouteBanner.difficulty_breakdown.length > 0" class="w-full h-1 flex bg-slate-100">
              <div
                v-for="seg in activeRouteBanner.difficulty_breakdown"
                :key="'dseg-' + seg.difficulty"
                class="h-full"
                :style="{ width: `${seg.percent ?? seg.percentage ?? 100}%`, backgroundColor: seg.color }"
              ></div>
            </div>
            <div class="px-2.5 py-2 flex items-center justify-between gap-1.5">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="truncate font-extrabold text-xs">🥾 {{ activeRouteBanner.name }}</span>
                <span class="shrink-0 text-[10px] bg-white px-1.5 py-0.5 rounded-full border border-amber-200 tabular-metrics">{{ activeRouteBanner.distance_label }}</span>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button @click="centerActiveRoute" type="button" title="Centrar ruta" class="bg-white px-1.5 py-0.5 rounded-full text-[10px] border border-slate-200 cursor-pointer">🎯</button>
                <button v-if="activeRouteBanner.startCoord" @click="openActiveRouteStart" type="button" class="bg-amber-300/90 text-emerald-950 px-2 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer">🟢 Inicio</button>
                <button @click="clearSelectedRoute" type="button" class="text-slate-400 hover:text-rose-600 font-bold px-1 cursor-pointer">✕</button>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl border border-slate-200/70">
            <button
              @click="explorerTab = 'all'"
              type="button"
              :class="[
                'py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1',
                explorerTab === 'all' ? 'bg-white text-emerald-950 shadow-2xs' : 'text-slate-500 hover:text-emerald-950'
              ]"
            >
              <span>📍 Explorar</span>
              <span class="text-[10px] text-slate-400 tabular-metrics">({{ explorerPlacesList.length }})</span>
            </button>
            <button
              @click="explorerTab = 'benefits'"
              type="button"
              :class="[
                'py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1',
                explorerTab === 'benefits' ? 'bg-white text-emerald-950 shadow-2xs' : 'text-slate-500 hover:text-emerald-950'
              ]"
            >
              <span>🎁 Cupones</span>
              <span class="text-[10px] text-amber-700 tabular-metrics">({{ partnerBenefitsCount }})</span>
            </button>
            <button
              @click="explorerTab = 'highlights'"
              type="button"
              :class="[
                'py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1',
                explorerTab === 'highlights' ? 'bg-white text-emerald-950 shadow-2xs' : 'text-slate-500 hover:text-emerald-950'
              ]"
            >
              <span>🎭 Agenda</span>
              <span class="text-[10px] text-slate-400 tabular-metrics">({{ posters.length }})</span>
            </button>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-3 space-y-2.5 hide-scrollbar">
          <div v-if="loading" class="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <div class="w-8 h-8 border-3 border-emerald-800 border-t-amber-400 rounded-full animate-spin"></div>
            <span class="text-xs font-bold">Sincronizando directorio...</span>
          </div>

          <template v-else-if="explorerTab === 'highlights'">
            <router-link
              to="/eventos"
              class="w-full bg-gradient-to-r from-emerald-950 to-emerald-800 text-white p-3 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center text-sm font-black">📱</span>
                <div>
                  <div class="text-xs font-extrabold">Abrir Modo Reels Vertical</div>
                  <div class="text-[10px] text-emerald-200">Explorar eventos a pantalla completa</div>
                </div>
              </div>
              <span class="text-amber-300 font-black text-sm">→</span>
            </router-link>

            <div v-if="posters.length === 0" class="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-200/70">
              No hay eventos o campañas destacadas en este momento.
            </div>
            <div
              v-for="poster in posters"
              :key="'desk-poster-' + poster.id"
              @click="selectedPoster = poster; selectedPlace = null"
              class="bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-amber-400 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div class="h-36 w-full relative overflow-hidden bg-slate-900">
                <video
                  v-if="isPosterVideo(poster)"
                  :src="getPosterImage(poster)"
                  muted
                  loop
                  playsinline
                  preload="metadata"
                  class="w-full h-full object-cover"
                ></video>
                <img v-else :src="getPosterImage(poster)" :alt="poster.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-xs" :class="poster.type === 'event' ? 'bg-amber-400 text-emerald-950' : 'bg-emerald-950 text-amber-300'">
                  {{ poster.type === 'event' ? '🎉 Evento Cultural' : '⭐ Destacado' }}
                </span>
                <span v-if="poster.event_date" class="absolute bottom-2 left-2.5 bg-black/70 backdrop-blur-xs text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  📅 {{ poster.event_date }}
                </span>
              </div>
              <div class="p-3">
                <h4 class="font-extrabold text-sm text-emerald-950 truncate">{{ poster.title }}</h4>
                <p class="text-xs text-slate-500 line-clamp-2 mt-0.5">{{ poster.description || 'Experiencia destacada en Zapatoca.' }}</p>
              </div>
            </div>
          </template>

          <template v-else>
            <div v-if="explorerTab === 'all' && !hasActiveFilter && posters.length > 0" class="pb-1">
              <div class="flex items-center justify-between mb-1.5 px-0.5">
                <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">✨ Reels & Agenda hoy</span>
                <router-link to="/eventos" class="text-[11px] font-extrabold text-emerald-800 hover:underline">📱 Ver Reels →</router-link>
              </div>
              <div class="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
                <router-link
                  v-for="poster in posters.slice(0, 5)"
                  :key="'mini-post-' + poster.id"
                  to="/eventos"
                  class="shrink-0 w-28 h-36 rounded-2xl overflow-hidden relative cursor-pointer border border-slate-200 shadow-2xs group bg-slate-900"
                >
                  <video
                    v-if="isPosterVideo(poster)"
                    :src="getPosterImage(poster)"
                    muted
                    playsinline
                    preload="metadata"
                    class="w-full h-full object-cover"
                  ></video>
                  <img v-else :src="getPosterImage(poster)" :alt="poster.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-2 flex flex-col justify-end">
                    <span class="text-[8px] font-extrabold text-amber-300 uppercase">{{ poster.type === 'event' ? '🎉 Evento' : '⭐ Reel' }}</span>
                    <p class="text-white font-bold text-[11px] leading-tight line-clamp-2">{{ poster.title }}</p>
                  </div>
                </router-link>
              </div>
            </div>

            <div
              v-if="(explorerTab === 'benefits' ? partnerPlacesWithOffers : explorerPlacesList).length === 0"
              class="bg-white rounded-2xl p-6 text-center border border-slate-200/80 space-y-2"
            >
              <p class="text-xs font-bold text-slate-600">No encontramos lugares con estos filtros.</p>
              <button @click="clearFilters" type="button" class="text-xs font-extrabold text-emerald-800 underline cursor-pointer">Restablecer filtros</button>
            </div>

            <div
              v-for="place in (explorerTab === 'benefits' ? partnerPlacesWithOffers : explorerPlacesList)"
              :key="'exp-' + place.place_id"
              @mouseenter="previewPlaceOnMap(place)"
              @click="selectExplorerPlace(place)"
              :class="[
                'bg-white rounded-2xl p-3 border transition-all cursor-pointer flex gap-3 items-start group',
                selectedPlace && String(selectedPlace.place_id) === String(place.place_id)
                  ? 'border-emerald-800 ring-2 ring-emerald-800/15 shadow-md'
                  : place.is_partner || place.offer_title
                    ? 'border-amber-300/80 hover:border-amber-400 shadow-2xs hover:shadow-md'
                    : 'border-slate-200/80 hover:border-emerald-700/40 shadow-2xs hover:shadow-sm'
              ]"
            >
              <div class="relative shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img :src="place.image_url || '/logo.png'" :alt="place.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <span v-if="place.is_partner || place.offer_title" class="absolute top-1 left-1 bg-emerald-950/90 text-amber-300 text-[9px] font-black px-1.5 py-0.5 rounded-md">
                  ★ Aliado
                </span>
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-1.5">
                  <h4 class="font-extrabold text-sm text-emerald-950 leading-tight truncate group-hover:text-emerald-800">{{ place.name }}</h4>
                  <span v-if="place.rating" class="shrink-0 text-[11px] font-extrabold text-emerald-950 bg-stone-100 px-1.5 py-0.5 rounded-md tabular-metrics">
                    ⭐ {{ Number(place.rating).toFixed(1) }}
                  </span>
                </div>

                <div class="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 truncate">
                  <span class="w-2 h-2 rounded-full shrink-0" :style="{ backgroundColor: getCategoryColor(place.category) }"></span>
                  <span class="font-semibold text-slate-600">{{ place.category }}</span>
                  <span v-if="getDistanceFromUser(place)" class="text-emerald-800 font-extrabold tabular-metrics">· 📍 {{ getDistanceFromUser(place) }}</span>
                </div>

                <p v-if="place.specialty || place.description" class="text-[11px] text-slate-500 line-clamp-1 mt-1">
                  {{ place.specialty || place.description }}
                </p>

                <div class="mt-2 flex items-center justify-between gap-2">
                  <span v-if="place.offer_title" class="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-950 bg-amber-100/90 border border-amber-300/80 px-2 py-0.5 rounded-lg truncate max-w-[190px]">
                    🎁 {{ place.offer_title }}
                  </span>
                  <span v-else-if="place.schedule" class="text-[10px] font-semibold text-slate-400 truncate">
                    🕒 {{ place.schedule }}
                  </span>
                  <span v-else></span>

                  <button
                    @click.stop="openDirections(place)"
                    type="button"
                    class="shrink-0 text-[10px] font-extrabold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                    title="Trazar guía peatonal en el mapa"
                  >
                    🧭 Guiarme
                  </button>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </aside>

    <div
      style="margin-top: env(safe-area-inset-top, 0px);"
      class="md:hidden absolute top-[44px] left-2.5 right-2.5 z-[1000] pointer-events-none flex flex-col gap-1.5"
    >
      <div class="relative pointer-events-auto">
        <div class="bg-white/95 backdrop-blur-xl rounded-full shadow-[0_8px_24px_rgba(5,46,22,0.15)] border border-white/80 flex items-center px-3.5 py-1.5 transition-all focus-within:ring-2 ring-amber-400">
          <svg class="w-4 h-4 text-emerald-800/60 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            @focus="isSearchFocused = true"
            @input="onSearchInput"
            type="text"
            placeholder="Buscar hoteles, cafés, atractivos..."
            class="bg-transparent border-none outline-none w-full text-emerald-950 font-semibold placeholder-slate-400 text-xs"
          />
          <button
            v-if="hasActiveFilter"
            @click="clearFilters"
            type="button"
            class="text-slate-400 hover:text-rose-600 p-1 rounded-full shrink-0 mr-1 cursor-pointer text-xs font-bold"
          >
            ✕
          </button>
          <button
            @click="showCategoryChips = !showCategoryChips"
            type="button"
            :class="[
              'rounded-full p-1.5 transition-all shrink-0 shadow-xs cursor-pointer flex items-center gap-1',
              activeCategories.length > 0 ? 'bg-amber-400 text-emerald-950 font-extrabold px-2' : 'bg-emerald-950 text-white'
            ]"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path></svg>
            <span v-if="activeCategories.length > 0" class="text-[10px] tabular-metrics">{{ activeCategories.length }}</span>
          </button>
        </div>

        <div
          v-if="isSearchFocused && searchQuery.trim().length > 0"
          class="absolute top-full left-0 right-0 mt-1.5 bg-white/96 backdrop-blur-xl rounded-2xl shadow-2xl border border-emerald-950/10 max-h-60 overflow-y-auto z-50 divide-y divide-slate-100"
        >
          <div v-if="searchResults.length === 0" class="p-3.5 text-center text-xs text-slate-500">
            Sin resultados para "<span class="font-bold text-emerald-950">{{ searchQuery }}</span>"
          </div>
          <button
            v-for="place in searchResults"
            :key="'mob-res-' + place.place_id"
            type="button"
            @click="selectSearchResult(place)"
            class="w-full px-3.5 py-2.5 text-left hover:bg-emerald-50/70 flex items-center gap-2.5 cursor-pointer"
          >
            <img :src="place.image_url || '/logo.png'" :alt="place.name" class="w-8 h-8 rounded-lg object-cover shrink-0 bg-slate-100 border border-slate-200" />
            <div class="min-w-0 flex-1">
              <div class="font-extrabold text-xs text-emerald-950 truncate">{{ place.name }}</div>
              <div class="text-[10px] text-slate-500 truncate">{{ place.category }} {{ place.formatted_address ? `· ${place.formatted_address}` : '' }}</div>
            </div>
          </button>
        </div>
      </div>

      <div v-show="showCategoryChips" class="flex flex-nowrap overflow-x-auto hide-scrollbar items-center gap-1.5 pointer-events-auto py-0.5">
        <button
          @click="toggleBenefitsFilter"
          type="button"
          :class="[
            'shrink-0 px-2.5 py-1 rounded-full shadow-xs text-[11px] font-extrabold whitespace-nowrap flex items-center gap-1 cursor-pointer border',
            onlyWithBenefits ? 'bg-amber-400 text-emerald-950 border-amber-500' : 'bg-amber-50/95 backdrop-blur-md text-emerald-950 border-amber-300/90'
          ]"
        >
          <span>🎁 Beneficios</span>
          <span class="text-[9px] px-1.5 rounded-full tabular-metrics bg-emerald-950 text-amber-300">{{ partnerBenefitsCount }}</span>
        </button>

        <button
          @click="showPlansPicker = !showPlansPicker"
          type="button"
          :class="[
            'shrink-0 px-2.5 py-1 rounded-full shadow-xs text-[11px] font-extrabold whitespace-nowrap flex items-center gap-1 cursor-pointer border',
            activeCuratedPlanId ? 'bg-emerald-950 text-amber-400 border-emerald-900' : 'bg-white/95 backdrop-blur-md text-emerald-950 border-emerald-200'
          ]"
        >
          <span>✨ {{ activeCuratedPlan ? activeCuratedPlan.shortTitle : 'Planes 1 Clic' }}</span>
        </button>

        <button
          @click="toggleShowAllTrails"
          type="button"
          :class="[
            'shrink-0 px-2.5 py-1 rounded-full shadow-xs text-[11px] font-extrabold whitespace-nowrap flex items-center gap-1 cursor-pointer border',
            showAllTrails ? 'bg-emerald-950 text-amber-400 border-emerald-900' : 'bg-white/95 backdrop-blur-md text-emerald-950 border-emerald-200'
          ]"
        >
          <span>🥾 Senderos</span>
        </button>

        <button
          v-for="cat in categories"
          :key="'mob-cat-' + cat.name"
          @click="toggleCategory(cat.name)"
          type="button"
          :class="[
            'shrink-0 px-2.5 py-1 rounded-full shadow-xs text-[11px] font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer border',
            activeCategories.includes(cat.name) ? 'bg-emerald-950 text-white border-emerald-900' : 'bg-white/92 backdrop-blur-md text-slate-700 border-white/80'
          ]"
        >
          <span class="w-2 h-2 rounded-full shrink-0" :style="{ backgroundColor: cat.color }"></span>
          <span>{{ cat.icon }} {{ cat.name }}</span>
        </button>
      </div>

      <div v-if="showPlansPicker" class="bg-white/96 backdrop-blur-xl rounded-2xl shadow-xl border border-emerald-950/10 p-2.5 pointer-events-auto space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-extrabold text-emerald-950">🧭 ¿Qué plan quieres hacer hoy?</span>
          <button @click="showPlansPicker = false" type="button" class="text-slate-400 text-xs font-bold cursor-pointer">✕</button>
        </div>
        <div class="grid grid-cols-1 gap-1.5">
          <button
            v-for="plan in curatedPlans"
            :key="'mob-plan-' + plan.id"
            type="button"
            @click="selectCuratedPlan(plan.id)"
            :class="[
              'text-left p-2 rounded-xl border transition-all cursor-pointer flex items-start gap-2',
              activeCuratedPlanId === plan.id ? 'bg-emerald-950 text-white border-emerald-900' : 'bg-stone-50 text-emerald-950 border-slate-200/80'
            ]"
          >
            <span class="text-sm leading-none mt-0.5">{{ plan.icon }}</span>
            <div class="min-w-0">
              <div class="text-xs font-extrabold leading-tight">{{ plan.title }}</div>
              <div :class="['text-[10px] mt-0.5', activeCuratedPlanId === plan.id ? 'text-amber-300' : 'text-slate-500']">{{ plan.subtitle }}</div>
            </div>
          </button>
        </div>
      </div>

      <div v-if="activeGuide || activeRouteBanner" class="flex flex-col gap-1.5 pointer-events-auto">
        <div v-if="activeGuide" class="bg-emerald-950/95 backdrop-blur-xl text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg flex items-center justify-between gap-2 border border-amber-400/50">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-5 h-5 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center text-[11px] font-black shrink-0">🧭</span>
            <span class="truncate font-extrabold text-[11px]">{{ activeGuide.targetName }}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <span class="bg-white/15 text-amber-300 px-1.5 py-0.5 rounded text-[10px] font-extrabold tabular-metrics">{{ activeGuide.distanceLabel }} · ~{{ activeGuide.walkingMinutes }}m</span>
            <button v-if="!isTrackingLocation" @click="toggleUserLocation" type="button" class="bg-amber-400 text-emerald-950 px-1.5 py-0.5 rounded text-[10px] font-extrabold cursor-pointer">📡 GPS</button>
            <button @click="clearGuideLine" type="button" class="text-slate-300 font-bold px-1 cursor-pointer">✕</button>
          </div>
        </div>

        <div v-if="activeRouteBanner" class="bg-white/95 backdrop-blur-md text-emerald-950 text-xs font-bold rounded-xl shadow-lg overflow-hidden border border-amber-400">
          <div v-if="activeRouteBanner.difficulty_breakdown && activeRouteBanner.difficulty_breakdown.length > 0" class="w-full h-1 flex bg-slate-100">
            <div
              v-for="seg in activeRouteBanner.difficulty_breakdown"
              :key="'mseg-' + seg.difficulty"
              class="h-full"
              :style="{ width: `${seg.percent ?? seg.percentage ?? 100}%`, backgroundColor: seg.color }"
            ></div>
          </div>
          <div class="px-2.5 py-1.5 flex items-center justify-between gap-1.5">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: activeRouteBanner.color || '#eab308' }"></span>
              <span class="truncate font-extrabold text-[11px]">🥾 {{ activeRouteBanner.name }}</span>
              <span v-if="activeRouteBanner.distance_label" class="shrink-0 text-[10px] bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded-full tabular-metrics border border-emerald-200/60">{{ activeRouteBanner.distance_label }}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button @click="centerActiveRoute" type="button" class="bg-emerald-100/80 text-emerald-900 px-1.5 py-0.5 rounded-full text-[10px] cursor-pointer">🎯</button>
              <button v-if="activeRouteBanner.startCoord" @click="openActiveRouteStart" type="button" class="bg-amber-200/80 text-emerald-950 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer">🟢 Inicio</button>
              <button
                v-if="routeNearbyPlaces.length > 0"
                @click="showRouteStops = !showRouteStops"
                type="button"
                :class="[
                  'px-1.5 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer border',
                  showRouteStops ? 'bg-emerald-950 text-amber-300 border-emerald-900' : 'bg-amber-50 text-amber-900 border-amber-300'
                ]"
              >
                🍹 {{ routeNearbyPlaces.length }}
              </button>
              <button @click="clearSelectedRoute" type="button" class="text-slate-400 hover:text-rose-600 font-bold px-1 text-xs cursor-pointer">✕</button>
            </div>
          </div>

          <div v-if="showRouteStops && routeNearbyPlaces.length > 0" class="px-2.5 py-1.5 border-t border-slate-200/80 bg-stone-50/95">
            <div class="flex gap-1.5 overflow-x-auto hide-scrollbar pb-0.5">
              <button
                v-for="stop in routeNearbyPlaces"
                :key="'mstop-' + stop.place_id"
                type="button"
                @click="selectSearchResult(stop)"
                class="shrink-0 bg-white border border-slate-200/90 rounded-lg px-2 py-1 text-left flex items-center gap-1.5 max-w-[180px] cursor-pointer"
              >
                <img :src="stop.image_url || '/logo.png'" class="w-6 h-6 rounded-md object-cover shrink-0 border border-slate-200" />
                <div class="min-w-0">
                  <div class="text-[10px] font-extrabold text-emerald-950 truncate">{{ stop.name }}</div>
                  <div class="text-[9px] text-emerald-800 font-bold truncate">{{ stop.offer_title ? `🎁 ${stop.offer_title}` : stop.category }}</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="route.path === '/' && !isMobileExplorerOpen && !selectedPlace && !selectedPoster"
      style="margin-bottom: env(safe-area-inset-bottom, 0px);"
      class="md:hidden fixed bottom-[70px] left-3 z-[1006] pointer-events-auto"
    >
      <button
        @click="setMobileExplorer(true)"
        type="button"
        class="bg-emerald-950/95 backdrop-blur-xl text-white pl-3 pr-3.5 py-2 rounded-full shadow-xl border border-white/15 flex items-center gap-2 text-xs font-extrabold cursor-pointer active:scale-95 transition-transform"
      >
        <span class="text-amber-400">🧭</span>
        <span>Explorar ({{ explorerPlacesList.length }})</span>
        <span v-if="partnerBenefitsCount > 0" class="bg-amber-400 text-emerald-950 text-[10px] font-black px-1.5 py-0.2 rounded-full">
          🎁 {{ partnerBenefitsCount }}
        </span>
      </button>
    </div>

    <transition name="slide-up">
      <div
        v-if="route.path === '/' && isMobileExplorerOpen"
        style="margin-bottom: env(safe-area-inset-bottom, 0px);"
        :class="[
          'md:hidden fixed left-0 right-0 bottom-[60px] z-[1012] bg-stone-50/98 backdrop-blur-2xl rounded-t-3xl shadow-[0_-14px_40px_rgba(5,46,22,0.22)] border-t border-emerald-950/10 flex flex-col pointer-events-auto transition-all duration-300',
          isMobileSheetTall ? 'h-[80dvh]' : 'h-[54dvh]'
        ]"
      >
        <div class="px-4 pt-2 pb-2 bg-white rounded-t-3xl border-b border-slate-200/80 shrink-0">
          <div class="w-full flex justify-center pb-1.5" @click="isMobileSheetTall = !isMobileSheetTall">
            <div class="w-10 h-1 rounded-full bg-slate-300 cursor-pointer"></div>
          </div>
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-extrabold text-emerald-950 leading-tight">Explorar Zapatoca</h3>
              <p class="text-[11px] text-slate-500">{{ explorerPlacesList.length }} lugares · {{ partnerBenefitsCount }} beneficios activos</p>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                @click="isMobileSheetTall = !isMobileSheetTall"
                type="button"
                class="bg-stone-100 text-slate-700 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer"
              >
                {{ isMobileSheetTall ? 'Reducir ▾' : 'Ampliar ▴' }}
              </button>
              <button
                @click="setMobileExplorer(false)"
                type="button"
                class="bg-slate-100 text-slate-600 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl mt-2">
            <button
              @click="explorerTab = 'all'"
              type="button"
              :class="[
                'py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer',
                explorerTab === 'all' ? 'bg-white text-emerald-950 shadow-2xs' : 'text-slate-500'
              ]"
            >
              📍 Lugares ({{ explorerPlacesList.length }})
            </button>
            <button
              @click="explorerTab = 'benefits'"
              type="button"
              :class="[
                'py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer',
                explorerTab === 'benefits' ? 'bg-white text-emerald-950 shadow-2xs' : 'text-slate-500'
              ]"
            >
              🎁 Cupones ({{ partnerBenefitsCount }})
            </button>
            <button
              @click="explorerTab = 'highlights'"
              type="button"
              :class="[
                'py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer',
                explorerTab === 'highlights' ? 'bg-white text-emerald-950 shadow-2xs' : 'text-slate-500'
              ]"
            >
              🎭 Agenda ({{ posters.length }})
            </button>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-3 space-y-2.5 hide-scrollbar">
          <template v-if="explorerTab === 'highlights'">
            <router-link
              to="/eventos"
              @click="setMobileExplorer(false)"
              class="w-full bg-gradient-to-r from-emerald-950 to-emerald-800 text-white p-3 rounded-2xl flex items-center justify-between shadow-xs"
            >
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center text-xs font-black">📱</span>
                <span class="text-xs font-extrabold">Abrir Feed Estilo TikTok / Reels</span>
              </div>
              <span class="text-amber-300 font-black text-xs">→</span>
            </router-link>

            <div
              v-for="poster in posters"
              :key="'mob-sheet-poster-' + poster.id"
              @click="setMobileExplorer(false); selectedPoster = poster; selectedPlace = null"
              class="bg-white rounded-2xl p-2.5 border border-slate-200/80 flex items-center gap-3 shadow-2xs cursor-pointer"
            >
              <div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-900 relative">
                <video
                  v-if="isPosterVideo(poster)"
                  :src="getPosterImage(poster)"
                  muted
                  playsinline
                  preload="metadata"
                  class="w-full h-full object-cover"
                ></video>
                <img v-else :src="getPosterImage(poster)" :alt="poster.title" class="w-full h-full object-cover" />
              </div>
              <div class="min-w-0 flex-1">
                <span class="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full" :class="poster.type === 'event' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'">
                  {{ poster.type === 'event' ? '🎉 Evento' : '⭐ Destacado' }}
                </span>
                <h4 class="font-extrabold text-xs text-emerald-950 truncate mt-1">{{ poster.title }}</h4>
                <p class="text-[11px] text-slate-500 line-clamp-1">{{ poster.event_date ? `📅 ${poster.event_date}` : poster.description }}</p>
              </div>
            </div>
          </template>

          <template v-else>
            <div
              v-for="place in (explorerTab === 'benefits' ? partnerPlacesWithOffers : explorerPlacesList)"
              :key="'mob-exp-' + place.place_id"
              @click="setMobileExplorer(false); selectExplorerPlace(place)"
              class="bg-white rounded-2xl p-2.5 border border-slate-200/80 flex items-center gap-3 shadow-2xs cursor-pointer"
            >
              <div class="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img :src="place.image_url || '/logo.png'" :alt="place.name" class="w-full h-full object-cover" />
                <span v-if="place.is_partner || place.offer_title" class="absolute top-0.5 left-0.5 bg-emerald-950/90 text-amber-300 text-[8px] font-black px-1 rounded">★</span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-1">
                  <h4 class="font-extrabold text-xs text-emerald-950 truncate">{{ place.name }}</h4>
                  <span v-if="getDistanceFromUser(place)" class="text-[10px] font-extrabold text-emerald-800 tabular-metrics shrink-0">{{ getDistanceFromUser(place) }}</span>
                </div>
                <div class="text-[11px] text-slate-500 truncate">{{ place.category }} {{ place.specialty ? `· ${place.specialty}` : '' }}</div>
                <div v-if="place.offer_title" class="text-[10px] font-extrabold text-amber-800 truncate mt-0.5">🎁 {{ place.offer_title }}</div>
              </div>
              <button
                @click.stop="setMobileExplorer(false); openDirections(place)"
                type="button"
                class="shrink-0 bg-emerald-50 text-emerald-900 px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer"
              >
                🧭
              </button>
            </div>
          </template>
        </div>
      </div>
    </transition>

    <div
      style="margin-bottom: env(safe-area-inset-bottom, 0px);"
      :class="[
        'fixed right-3.5 md:right-6 z-[1009] flex flex-col items-end gap-2 pointer-events-auto transition-all duration-300',
        route.path === '/rutas'
          ? 'bottom-[74px] md:bottom-8'
          : isMobileExplorerOpen
            ? 'hidden md:flex md:bottom-8'
            : 'bottom-[74px] md:bottom-8'
      ]"
    >
      <button
        v-if="isTrackingLocation && isUserOutsideZapatoca"
        @click="centerOnZapatoca"
        type="button"
        class="bg-emerald-950 hover:bg-emerald-900 text-amber-400 border border-emerald-800 shadow-lg rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1.5"
      >
        <span>📍 Volver a Zapatoca</span>
      </button>

      <button
        v-if="isTrackingLocation"
        @click="stopUserLocation"
        type="button"
        title="Desactivar ubicación GPS"
        class="bg-white/95 text-slate-700 hover:text-rose-600 border border-slate-200 shadow-md rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1.5"
      >
        <span class="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
        <span>GPS Activo · Salir</span>
      </button>

      <button
        @click="toggleUserLocation"
        type="button"
        :title="isTrackingLocation ? 'Centrar en mi ubicación actual' : 'Mostrar mi ubicación en el mapa'"
        :class="[
          'w-12 h-12 rounded-full shadow-xl border flex items-center justify-center transition-transform active:scale-95 cursor-pointer',
          isTrackingLocation
            ? 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700 ring-4 ring-blue-400/30'
            : 'bg-white text-emerald-950 border-slate-200 hover:bg-emerald-50'
        ]"
      >
        <svg v-if="isLocating" class="w-5 h-5 animate-spin text-current" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
        </svg>
        <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06z"></path>
        </svg>
      </button>
    </div>

    <transition name="slide-fade">
      <div
        v-if="locationNotice"
        class="fixed bottom-32 md:bottom-24 right-4 md:right-20 z-[1016] max-w-[270px] sm:max-w-xs bg-white/96 backdrop-blur-md border border-emerald-200 shadow-xl rounded-2xl px-4 py-3 text-xs text-emerald-950 flex items-start gap-2.5 pointer-events-auto"
      >
        <span class="text-base leading-none mt-0.5">📡</span>
        <div class="flex-1 font-semibold leading-snug">{{ locationNotice }}</div>
        <button @click="locationNotice = null" class="text-slate-400 hover:text-slate-600 font-bold cursor-pointer">✕</button>
      </div>
    </transition>

    <transition name="slide-fade">
      <div v-if="selectedPoster" class="fixed inset-y-0 right-0 w-full md:w-[420px] bg-white shadow-2xl z-[9999] flex flex-col border-l border-slate-100">
        <button @click="selectedPoster = null" type="button" class="absolute top-4 right-4 bg-emerald-950/70 backdrop-blur-md text-white p-2 rounded-full shadow-md hover:bg-emerald-950 transition-colors z-10 cursor-pointer">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        <div class="w-full h-52 sm:h-60 max-h-[34vh] relative shrink-0 overflow-hidden bg-slate-950 border-b border-slate-200">
          <video
            v-if="isPosterVideo(selectedPoster)"
            :src="getPosterImage(selectedPoster)"
            autoplay
            loop
            controls
            playsinline
            class="w-full h-full object-cover"
          ></video>
          <img v-else :src="getPosterImage(selectedPoster)" :alt="selectedPoster.title" class="w-full h-full object-cover object-center" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none"></div>
          <span class="absolute bottom-3 left-4 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow-sm pointer-events-none" :class="selectedPoster.type === 'event' ? 'bg-amber-400 text-emerald-950' : 'bg-emerald-950 text-amber-300'">
            {{ selectedPoster.type === 'event' ? '🎉 Evento Cultural' : '⭐ Comercio Destacado' }}
          </span>
        </div>

        <div class="flex-1 overflow-y-auto p-5 sm:p-6 flex flex-col gap-4 hide-scrollbar bg-stone-50">
          <h2 class="text-xl sm:text-2xl font-extrabold text-emerald-950 leading-tight">{{ selectedPoster.title }}</h2>
          
          <div class="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
            <p class="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
              {{ selectedPoster.description || 'Descubre más sobre esta experiencia recomendada en Zapatoca.' }}
            </p>
          </div>

          <div class="mt-auto pt-4 flex flex-col sm:flex-row gap-2.5">
            <button 
              @click="openPosterDirections(selectedPoster)" 
              type="button"
              class="flex-1 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold py-3 px-4 rounded-xl shadow-sm transition-colors flex justify-center items-center gap-2 cursor-pointer text-sm"
            >
              <span>🧭 Guiarme en el mapa</span>
            </button>
            
            <button 
              @click="sharePosterItem(selectedPoster)" 
              type="button"
              class="bg-emerald-950 hover:bg-emerald-900 text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-colors flex justify-center items-center gap-2 cursor-pointer text-sm"
            >
              <span>📤 Compartir</span>
            </button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="slide-fade">
      <div v-if="selectedPlace" class="fixed inset-y-0 right-0 w-full md:w-[430px] bg-white shadow-2xl z-[9999] flex flex-col border-l border-slate-100">
        <button @click="closePlaceDrawer" type="button" class="absolute top-4 right-4 bg-emerald-950/75 backdrop-blur-md text-white p-2 rounded-full shadow-md hover:bg-emerald-950 transition-colors z-10 cursor-pointer">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        <div class="w-full h-44 sm:h-52 max-h-[28vh] relative shrink-0 overflow-hidden bg-slate-100 border-b border-slate-200">
          <img :src="selectedPlace.image_url || '/logo.png'" :alt="selectedPlace.name" class="w-full h-full object-cover object-center" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"></div>

          <div v-if="selectedPlace.is_partner || selectedPlace.offer_title" class="absolute top-3.5 left-4">
            <span class="px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 text-emerald-950 shadow-md flex items-center gap-1 border border-white/70">
              <span>🤝 Comercio Aliado Oficial</span>
            </span>
          </div>

          <div class="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
            <span v-if="selectedPlace.category" class="px-3 py-1 rounded-full text-[11px] font-extrabold text-white shadow-sm" :style="{ backgroundColor: getCategoryColor(selectedPlace.category) }">
              {{ selectedPlace.category }}
            </span>
            <div class="flex items-center gap-1.5">
              <span v-if="getDistanceFromUser(selectedPlace)" class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white/95 text-emerald-950 shadow-sm flex items-center gap-1 tabular-metrics">
                <span>📍</span>
                <span>A {{ getDistanceFromUser(selectedPlace) }}</span>
              </span>
              <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-950/85 text-amber-300 shadow-sm tabular-metrics">
                🛂 {{ selectedPlace.checkins_count || 0 }} sellos
              </span>
            </div>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-5 sm:p-6 flex flex-col gap-3.5 hide-scrollbar bg-stone-50">
          <div class="flex items-start justify-between gap-2">
            <h2 class="text-xl sm:text-2xl font-extrabold text-emerald-950 leading-tight">{{ selectedPlace.name }}</h2>
            <button
              @click="toggleSavePlace(selectedPlace)"
              type="button"
              :class="[
                'shrink-0 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer flex items-center gap-1',
                isPlaceInPlan(selectedPlace.place_id)
                  ? 'bg-amber-400 text-emerald-950 border-amber-500 shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-amber-50 border-slate-200'
              ]"
              title="Guardar en Mi Plan de viaje"
            >
              <span>{{ isPlaceInPlan(selectedPlace.place_id) ? '⭐ En Mi Plan' : '☆ Mi Plan' }}</span>
            </button>
          </div>

          <div v-if="selectedPlace.specialty || selectedPlace.schedule || selectedPlace.price_range" class="flex flex-wrap gap-1.5">
            <span v-if="selectedPlace.specialty" class="inline-flex items-center gap-1 text-xs font-bold bg-amber-50 text-emerald-950 border border-amber-200/90 px-3 py-1 rounded-xl">
              ✨ {{ selectedPlace.specialty }}
            </span>
            <span v-if="selectedPlace.schedule" class="inline-flex items-center gap-1 text-xs font-semibold bg-white text-slate-700 border border-slate-200/80 px-2.5 py-1 rounded-xl">
              🕒 {{ selectedPlace.schedule }}
            </span>
            <span v-if="selectedPlace.price_range" class="inline-flex items-center gap-1 text-xs font-extrabold bg-emerald-50 text-emerald-900 border border-emerald-200/70 px-2.5 py-1 rounded-xl">
              💳 {{ selectedPlace.price_range }}
            </span>
          </div>

          <div
            v-if="selectedPlace.offer_title || selectedPlace.is_partner"
            class="bg-gradient-to-br from-amber-50 via-white to-amber-100/60 border-2 border-dashed border-amber-400 rounded-2xl p-4 shadow-xs space-y-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-300/80 px-2.5 py-0.5 rounded-full">
                🎁 Beneficio Exclusivo App
              </span>
              <span v-if="selectedPlace.offer_code" class="text-[11px] font-mono font-extrabold text-emerald-950 bg-white px-2 py-0.5 rounded border border-amber-300">
                #{{ selectedPlace.offer_code }}
              </span>
            </div>
            <p class="text-sm font-extrabold text-emerald-950 leading-snug">
              {{ selectedPlace.offer_title || 'Atención preferencial y recomendación oficial del Pasaporte Zapatoqueando' }}
            </p>
            <div v-if="activeCouponTicketPlaceId === selectedPlace.place_id" class="bg-emerald-950 text-white p-3 rounded-xl space-y-1 border border-amber-400/50">
              <div class="flex items-center justify-between text-[10px] text-amber-300 font-bold uppercase tracking-wider">
                <span>🎟️ Ticket Activo en Caja</span>
                <span class="tabular-metrics">{{ liveClockLabel }}</span>
              </div>
              <div class="text-xs font-extrabold">Muestra esta pantalla en {{ selectedPlace.name }}</div>
              <div class="text-[11px] font-mono text-amber-400 font-black">
                Código: {{ selectedPlace.offer_code || `ZPK-${selectedPlace.place_id}` }}
              </div>
            </div>
            <button
              v-else
              @click="activateCouponInBox(selectedPlace)"
              type="button"
              class="w-full bg-emerald-950 hover:bg-emerald-900 text-amber-400 font-extrabold py-2 px-3 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span>🎟️ Activar Ticket para Mostrar en Caja</span>
            </button>
          </div>

          <div class="bg-white p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-2.5 shadow-2xs">
            <div class="flex items-start gap-2 min-w-0">
              <svg class="w-4 h-4 shrink-0 text-emerald-700 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
              <span class="text-slate-700 text-xs sm:text-sm font-medium">{{ selectedPlace.formatted_address || 'Zapatoca, Santander' }}</span>
            </div>
            <button
              @click="toggleAudioGuide(selectedPlace)"
              type="button"
              :class="[
                'shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold transition-colors cursor-pointer flex items-center gap-1 border',
                isSpeakingAudio
                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
              ]"
              title="Escuchar historia y recomendación con voz"
            >
              <span>{{ isSpeakingAudio ? '⏹️ Detener' : '🔊 Escuchar' }}</span>
            </button>
          </div>

          <div v-if="selectedPlace.description" class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <p class="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{{ selectedPlace.description }}</p>
          </div>

          <div class="bg-white p-3.5 rounded-2xl border border-emerald-950/15 flex items-center justify-between gap-3 shadow-2xs">
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                <span>🛂 Pasaporte Turístico Zapatoca</span>
              </div>
              <p class="text-[11px] text-slate-500 leading-snug">
                {{ hasPassportStamp(selectedPlace.place_id) ? '¡Ya tienes el sello oficial de este lugar en tu Pasaporte!' : 'Registra tu visita y suma sellos para desbloquear beneficios.' }}
              </p>
            </div>
            <button
              @click="stampPlaceInPassport(selectedPlace)"
              type="button"
              :disabled="hasPassportStamp(selectedPlace.place_id)"
              :class="[
                'shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer',
                hasPassportStamp(selectedPlace.place_id)
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 cursor-default'
                  : 'bg-emerald-950 hover:bg-emerald-900 text-amber-400 shadow-sm'
              ]"
            >
              {{ hasPassportStamp(selectedPlace.place_id) ? '💮 Sellado ✓' : '💮 Sellar Visita' }}
            </button>
          </div>

          <div class="mt-auto pt-2 flex flex-col gap-2">
            <button
              v-if="selectedPlace.whatsapp || selectedPlace.is_partner || selectedPlace.offer_title"
              @click="contactPlaceWhatsApp(selectedPlace)"
              type="button"
              class="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold py-3 px-4 rounded-xl shadow-sm transition-colors flex justify-center items-center gap-2 cursor-pointer text-sm"
            >
              <span>💬 Reservar / Pedir con Beneficio por WhatsApp</span>
            </button>

            <div class="flex flex-col sm:flex-row gap-2">
              <button 
                @click="openDirections(selectedPlace)" 
                type="button"
                class="flex-1 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold py-3 px-4 rounded-xl shadow-sm transition-colors flex justify-center items-center gap-2 cursor-pointer text-sm"
              >
                <span>🧭 Guiarme en el mapa</span>
              </button>
              <button
                @click="sharePlaceItem(selectedPlace)"
                type="button"
                class="bg-emerald-950 hover:bg-emerald-900 text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-colors flex justify-center items-center gap-2 cursor-pointer text-sm"
                title="Compartir ubicación de este lugar"
              >
                <span>📤 Compartir</span>
              </button>
            </div>

            <button
              v-if="!selectedPlace.is_partner"
              @click="openPartnerApplyForPlace(selectedPlace)"
              type="button"
              class="mt-1 w-full text-center text-[11px] font-bold text-emerald-900 hover:text-emerald-950 bg-amber-50/90 hover:bg-amber-100 border border-amber-200/80 py-2 px-3 rounded-xl transition-colors cursor-pointer"
            >
              🏪 ¿Eres el propietario de {{ selectedPlace.name }}? Vincúlate como Comercio Aliado aquí →
            </button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="slide-up">
      <div v-if="showPassportModal" class="fixed inset-0 bg-emerald-950/65 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
        <div class="bg-stone-50 rounded-3xl shadow-2xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden border border-amber-300/70">
          <div class="bg-emerald-950 text-white px-6 py-5 flex items-start justify-between gap-3 relative overflow-hidden">
            <div>
              <span class="text-[10px] font-black uppercase tracking-widest text-amber-400 block">República del Clima de Seda · Santander</span>
              <h3 class="text-lg sm:text-xl font-extrabold text-white mt-0.5 flex items-center gap-2">
                <span>🛂 Pasaporte Turístico Zapatoca</span>
              </h3>
              <p class="text-xs text-emerald-200 mt-1">
                Nivel actual: <strong class="text-amber-300">{{ passportLevel.title }}</strong> ({{ passportStamps.length }} sellos)
              </p>
            </div>
            <button @click="showPassportModal = false" type="button" class="text-emerald-200 hover:text-white p-1.5 rounded-full bg-white/10 cursor-pointer">
              ✕
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-5 space-y-4">
            <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
              <div class="flex justify-between items-center text-xs font-extrabold text-emerald-950">
                <span>{{ passportLevel.badge }} {{ passportLevel.title }}</span>
                <span class="tabular-metrics text-amber-700">{{ passportStamps.length }} / {{ passportLevel.nextGoal }} sellos</span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-emerald-700 via-amber-500 to-amber-400 transition-all duration-500"
                  :style="{ width: `${Math.min(100, Math.round((passportStamps.length / passportLevel.nextGoal) * 100))}%` }"
                ></div>
              </div>
              <p class="text-[11px] text-slate-600 leading-snug">
                {{ passportLevel.hint }}
              </p>
            </div>

            <div>
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">💮 Mis Sellos Coleccionados ({{ passportStamps.length }})</h4>
              <div v-if="passportStamps.length === 0" class="bg-white p-4 rounded-2xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                Aún no tienes sellos. Abre cualquier atractivo o comercio aliado en el mapa y pulsa <strong>"💮 Sellar Visita"</strong>.
              </div>
              <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div
                  v-for="stamp in passportStamps"
                  :key="stamp.place_id"
                  class="bg-white p-3 rounded-2xl border-2 border-emerald-800/30 shadow-2xs flex flex-col justify-between relative overflow-hidden"
                >
                  <span class="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full self-start mb-1">
                    💮 Sello Oficial
                  </span>
                  <div class="font-extrabold text-xs text-emerald-950 leading-tight truncate">{{ stamp.name }}</div>
                  <div class="text-[10px] text-slate-400 mt-1 tabular-metrics">{{ stamp.date }}</div>
                </div>
              </div>
            </div>

            <div>
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-amber-800 mb-2">🎁 Beneficios Activos en Comercios Aliados ({{ partnerPlacesWithOffers.length }})</h4>
              <div class="space-y-2">
                <div
                  v-for="partner in partnerPlacesWithOffers"
                  :key="partner.place_id"
                  @click="showPassportModal = false; selectSearchResult(partner)"
                  class="bg-white hover:bg-amber-50/60 p-3 rounded-2xl border border-amber-300/80 shadow-2xs flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <img :src="partner.image_url || '/logo.png'" class="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200" />
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold text-emerald-950 truncate">🤝 {{ partner.name }}</div>
                      <div class="text-[11px] font-bold text-amber-800 truncate">
                        🎁 {{ partner.offer_title || 'Beneficio exclusivo presentando tu Pasaporte' }}
                      </div>
                    </div>
                  </div>
                  <span class="shrink-0 text-[11px] font-extrabold bg-amber-400 text-emerald-950 px-2.5 py-1 rounded-xl">
                    Ver →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <transition name="slide-up">
      <div v-if="showPartnerApplyModal" class="fixed inset-0 bg-emerald-950/65 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
        <div class="bg-stone-50 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden border border-amber-300/80">
          <div class="bg-emerald-950 text-white px-6 py-5 flex items-start justify-between gap-3">
            <div>
              <span class="text-[10px] font-black uppercase tracking-widest text-amber-400 block">Alianza Comercial B2B · Zapatoqueando</span>
              <h3 class="text-lg font-extrabold text-white mt-0.5">🏪 Vincular mi Negocio a la Plataforma</h3>
              <p class="text-xs text-emerald-200 mt-1">Atrae turistas y senderistas directo a tu WhatsApp y caja registradora.</p>
            </div>
            <button @click="showPartnerApplyModal = false" type="button" class="text-emerald-200 hover:text-white p-1.5 rounded-full bg-white/10 cursor-pointer">
              ✕
            </button>
          </div>

          <form @submit.prevent="submitPartnerApplication" class="flex-1 overflow-y-auto p-5 space-y-3.5">
            <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-emerald-950 space-y-1">
              <div class="font-extrabold">¿Por qué vincular tu comercio a Zapatoqueando?</div>
              <div>1. 📍 <strong>Pin Dorado Destacado</strong> en el mapa y en el filtro de Beneficios.</div>
              <div>2. 🥾 <strong>Parada Recomendada</strong> para los turistas que terminan senderos cerca de tu local.</div>
              <div>3. 📲 <strong>Reservas y pedidos directo a tu WhatsApp</strong> sin comisiones de intermediarios.</div>
            </div>

            <div>
              <label class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Nombre de tu Negocio</label>
              <input v-model="partnerApplyForm.businessName" type="text" required placeholder="Ej: Restaurante El Solar / Café La Loma" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-emerald-950 font-semibold outline-none focus:border-emerald-700" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Categoría</label>
                <select v-model="partnerApplyForm.category" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold text-emerald-950 outline-none">
                  <option value="Restaurantes">🍽️ Restaurante</option>
                  <option value="CafeBar">☕ Café / Bar</option>
                  <option value="Hospedajes">🏨 Hotel / Hospedaje</option>
                  <option value="Fuentes de soda">🥤 Fuente de soda / Postres</option>
                  <option value="Puntos de interés">🛍️ Artesanías / Dulces / Experiencias</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Tu WhatsApp Comercial</label>
                <input v-model="partnerApplyForm.whatsapp" type="text" required placeholder="Ej: 3150000000" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-emerald-950 font-semibold outline-none" />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Especialidad de la Casa</label>
              <input v-model="partnerApplyForm.specialty" type="text" required placeholder="Ej: Cabro santandereano, génovas, café orgánico, vino de naranja" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-emerald-950 outline-none" />
            </div>

            <div>
              <label class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">🎁 ¿Qué beneficio o cortesía darás a los turistas de la App?</label>
              <input v-model="partnerApplyForm.offerTitle" type="text" required placeholder="Ej: 10% de descuento o bebida/postre de cortesía" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-emerald-950 font-semibold outline-none" />
              <div class="flex flex-wrap gap-1.5 mt-1.5">
                <button type="button" @click="partnerApplyForm.offerTitle = '10% de descuento mostrando la App Zapatoqueando'" class="text-[10px] font-bold bg-amber-100 text-emerald-950 px-2 py-0.5 rounded-lg cursor-pointer">+ 10% Dcto</button>
                <button type="button" @click="partnerApplyForm.offerTitle = 'Café o postre típico de cortesía con tu almuerzo'" class="text-[10px] font-bold bg-amber-100 text-emerald-950 px-2 py-0.5 rounded-lg cursor-pointer">+ Cortesía</button>
                <button type="button" @click="partnerApplyForm.offerTitle = 'Bebida refrescante 2x1 para senderistas'" class="text-[10px] font-bold bg-amber-100 text-emerald-950 px-2 py-0.5 rounded-lg cursor-pointer">+ 2x1 Senderistas</button>
              </div>
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" @click="showPartnerApplyModal = false" class="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer">Cancelar</button>
              <button type="submit" class="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold px-5 py-2.5 rounded-xl text-xs shadow-sm cursor-pointer">
                📲 Enviar Solicitud de Alianza
              </button>
            </div>
          </form>
        </div>
      </div>
    </transition>

    <router-view v-slot="{ Component }">
      <transition name="slide-up" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type {
  DifficultyBreakdownItem,
  PassportStamp,
  PlaceItem,
  PosterItem,
  RouteGeoJsonFeature,
  RouteSegmentItem,
  RouteViewModel
} from '../types/models'

interface UserCoordsState {
  lat: number
  lng: number
  accuracy: number
}

interface ActiveGuideState {
  targetLat: number
  targetLng: number
  targetName: string
  fromGps: boolean
  distanceLabel: string
  walkingMinutes: number
}

interface CuratedPlanItem {
  id: string
  icon: string
  shortTitle: string
  title: string
  subtitle: string
  categories: string[]
  enableTrails?: boolean
}

interface ActiveRouteBannerState {
  id?: number | string
  name: string
  difficulty: string
  color: string
  distance_label: string
  duration?: string | number | null
  difficulty_breakdown: DifficultyBreakdownItem[]
  startCoord: [number, number] | null
}

let routesLayer: L.LayerGroup | null = null
let activeRouteSegmentsLayer: L.LayerGroup | null = null
let guideLineLayer: L.LayerGroup | null = null
let planCircuitLayer: L.Polyline | null = null
let streetsLayer: L.GeoJSON | null = null
let markersLayer: L.FeatureGroup | null = null
let zapatocaMarker: L.Marker | null = null
let laFuenteMarker: L.Marker | null = null
let userLocationMarker: L.Marker | null = null
let userAccuracyCircle: L.Circle | null = null
let geoWatchId: number | null = null
let locationNoticeTimeout: ReturnType<typeof setTimeout> | null = null
let liveClockInterval: ReturnType<typeof setInterval> | null = null
let zapatocaBounds: L.LatLngBounds | null = null

let currentSelectedRouteId: number | string | null = null
let currentSelectedRouteName: string | null = null

const PARQUE_PRINCIPAL_COORDS = { lat: 6.816801, lng: -73.268689 }
const DIFFICULTY_COLORS: Record<string, string> = {
  'Fácil': '#eab308',
  'Media': '#f97316',
  'Difícil': '#ea580c',
  'Experto': '#dc2626'
}

// leaflet-textpath requiere L expuesto en window antes de su importación.
window.L = L
import 'leaflet-textpath'

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl

const createMinimalDot = (colorHex: string, isPartner = false): L.DivIcon => {
  if (isPartner) {
    return L.divIcon({
      className: 'minimal-marker partner-marker',
      html: `
        <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.25)'" onmouseout="this.style.transform='scale(1)'">
          <svg viewBox="0 0 28 28" width="26" height="26" style="filter: drop-shadow(0px 3px 5px rgba(5,46,22,0.55));">
            <circle cx="14" cy="14" r="12" fill="#fbbf24" stroke="#ffffff" stroke-width="2"/>
            <circle cx="14" cy="14" r="8.5" fill="${colorHex}"/>
          </svg>
          <span style="position:absolute;top:-4px;right:-4px;background:#052e16;color:#fbbf24;font-size:9px;font-weight:900;line-height:1;padding:2px 3px;border-radius:9999px;border:1.5px solid #fbbf24;">★</span>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14]
    })
  }
  return L.divIcon({
    className: 'minimal-marker',
    html: `<svg viewBox="0 0 24 24" width="20" height="20" style="filter: drop-shadow(0px 2px 3px rgba(0,0,0,0.5)); transform-origin: center; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.3)'" onmouseout="this.style.transform='scale(1)'"><circle cx="12" cy="12" r="10" fill="${colorHex}" stroke="white" stroke-width="2"/></svg>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11]
  })
}

const createUserLocationIcon = (): L.DivIcon => {
  return L.divIcon({
    className: 'user-gps-marker',
    html: `
      <div class="gps-marker-wrapper">
        <div class="gps-pulse-ring"></div>
        <div class="gps-core-dot"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  })
}

const places = ref<PlaceItem[]>([])
const posters = ref<PosterItem[]>([])
const allRoutesFeatures = ref<RouteGeoJsonFeature[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const selectedPlace = ref<PlaceItem | null>(null)
const selectedPoster = ref<PosterItem | null>(null)
const route = useRoute()
const isDesktopExplorerOpen = ref(true)
const isMobileExplorerOpen = ref(false)
const isMobileSheetTall = ref(false)
const explorerTab = ref('all')
const placeMarkersById = new Map<string, L.Marker>()
const searchQuery = ref('')
const isSearchFocused = ref(false)
const showCategoryChips = ref(true)
const searchInputRef = ref<HTMLInputElement | null>(null)
const isMapMoving = ref(false)
const userCoords = ref<UserCoordsState | null>(null)
const isLocating = ref(false)
const isTrackingLocation = ref(false)
const isUserOutsideZapatoca = ref(false)
const locationNotice = ref<string | null>(null)

const onlyWithBenefits = ref(false)
const showPlansPicker = ref(false)
const activeCuratedPlanId = ref<string | null>(null)
const showAllTrails = ref(false)
const onlySavedPlan = ref(false)
const savedPlaceIds = ref<string[]>([])
const passportStamps = ref<PassportStamp[]>([])
const showPassportModal = ref(false)
const showPartnerApplyModal = ref(false)
const activeCouponTicketPlaceId = ref<string | null>(null)
const liveClockLabel = ref('')
const isSpeakingAudio = ref(false)
const activeGuide = ref<ActiveGuideState | null>(null)

const partnerApplyForm = ref({
  businessName: '',
  category: 'Restaurantes',
  whatsapp: '',
  specialty: '',
  offerTitle: '10% de descuento mostrando la App Zapatoqueando'
})

const curatedPlans: CuratedPlanItem[] = [
  {
    id: 'cafe-sabores',
    icon: '☕',
    shortTitle: 'Plan Café y Sabores',
    title: 'Ruta del Café, Génova y Sabores',
    subtitle: 'Cafés especiales, restaurantes típicos y dulces tradicionales',
    categories: ['CafeBar', 'Restaurantes', 'Fuentes de soda']
  },
  {
    id: 'romantico-miradores',
    icon: '💑',
    shortTitle: 'Plan Miradores',
    title: 'Fin de Semana Romántico y Miradores',
    subtitle: 'Atractivos panorámicos, hospedajes con encanto y buena mesa',
    categories: ['Lugares turísticos', 'Hospedajes', 'CafeBar']
  },
  {
    id: 'familia-tradicion',
    icon: '👨‍👩‍👧‍👦',
    shortTitle: 'Plan Familia',
    title: 'Plan Familia, Historia y Tradición',
    subtitle: 'Puntos históricos, postres, parques y gastronomía familiar',
    categories: ['Puntos de interés', 'Lugares turísticos', 'Fuentes de soda', 'Restaurantes']
  },
  {
    id: 'senderista',
    icon: '🥾',
    shortTitle: 'Plan Senderista',
    title: 'Aventura Senderista + Hidratación',
    subtitle: 'Activa la red de senderos y los puntos de hidratación cercanos',
    categories: ['Lugares turísticos', 'Fuentes de soda', 'CafeBar'],
    enableTrails: true
  }
]

const activeCuratedPlan = computed(() => {
  return curatedPlans.find(p => p.id === activeCuratedPlanId.value) || null
})

let map: L.Map | null = null

const updateLiveClock = () => {
  const now = new Date()
  liveClockLabel.value = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const loadLocalTouristState = () => {
  try {
    const rawPlan = localStorage.getItem('zapatoqueando_mi_plan_v1')
    savedPlaceIds.value = rawPlan ? JSON.parse(rawPlan) : []
  } catch {
    savedPlaceIds.value = []
  }
  try {
    const rawPassport = localStorage.getItem('zapatoqueando_passport_v1')
    passportStamps.value = rawPassport ? JSON.parse(rawPassport) : []
  } catch {
    passportStamps.value = []
  }
}

const isPlaceInPlan = (placeId?: string | number | null): boolean => {
  return savedPlaceIds.value.includes(String(placeId))
}

const showLocationNotice = (msg: string, durationMs = 5000) => {
  locationNotice.value = msg
  if (locationNoticeTimeout) clearTimeout(locationNoticeTimeout)
  if (durationMs > 0) {
    locationNoticeTimeout = setTimeout(() => {
      locationNotice.value = null
    }, durationMs)
  }
}

const toggleSavePlace = (place?: PlaceItem | null) => {
  if (!place) return
  const id = String(place.place_id)
  const idx = savedPlaceIds.value.indexOf(id)
  if (idx === -1) {
    savedPlaceIds.value.push(id)
    showLocationNotice(`⭐ "${place.name}" guardado en Mi Plan de viaje.`, 3200)
  } else {
    savedPlaceIds.value.splice(idx, 1)
    if (savedPlaceIds.value.length === 0) {
      onlySavedPlan.value = false
    }
  }
  localStorage.setItem('zapatoqueando_mi_plan_v1', JSON.stringify(savedPlaceIds.value))
  updateMarkers()
  syncMarkersVisibility()
}

const hasPassportStamp = (placeId?: string | number | null): boolean => {
  return passportStamps.value.some(s => String(s.place_id) === String(placeId))
}

const passportLevel = computed(() => {
  const count = passportStamps.value.length
  if (count >= 5) {
    return {
      badge: '👑',
      title: 'Embajador del Clima de Seda',
      nextGoal: Math.max(count, 8),
      hint: '¡Nivel máximo alcanzado! Presenta tu Pasaporte en cualquier Comercio Aliado para redimir tus beneficios VIP.'
    }
  }
  if (count >= 2) {
    return {
      badge: '🥾',
      title: 'Caminante de Lengerke',
      nextGoal: 5,
      hint: `Te faltan ${5 - count} sellos para convertirte en Embajador del Clima de Seda.`
    }
  }
  return {
    badge: '🌱',
    title: 'Visitante Curioso',
    nextGoal: 2,
    hint: 'Sella tus primeros 2 lugares o comercios aliados en Zapatoca para subir al nivel Caminante de Lengerke.'
  }
})

const partnerPlacesWithOffers = computed(() => {
  return places.value.filter(p => p.is_partner || p.offer_title)
})

const partnerBenefitsCount = computed(() => {
  return partnerPlacesWithOffers.value.length
})

const trackPlaceMetric = async (placeId: string, type: 'view' | 'whatsapp' | 'checkin') => {
  if (!placeId) return
  try {
    const res = await fetch(`/api/places/${encodeURIComponent(placeId)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type })
    })
    if (res.ok) {
      const json: { data?: PlaceItem } | null = await res.json().catch(() => null)
      if (json?.data) {
        const idx = places.value.findIndex(p => String(p.place_id) === String(placeId))
        if (idx !== -1) {
          places.value[idx] = { ...places.value[idx], ...json.data }
        }
        if (selectedPlace.value && String(selectedPlace.value.place_id) === String(placeId)) {
          selectedPlace.value = { ...selectedPlace.value, ...json.data }
        }
      }
    }
  } catch {
    return
  }
}

const stampPlaceInPassport = (place?: PlaceItem | null) => {
  if (!place || hasPassportStamp(place.place_id)) return
  const now = new Date()
  const stamp: PassportStamp = {
    place_id: String(place.place_id),
    name: place.name,
    category: place.category,
    date: now.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
  }
  passportStamps.value.unshift(stamp)
  localStorage.setItem('zapatoqueando_passport_v1', JSON.stringify(passportStamps.value))
  window.dispatchEvent(new CustomEvent('passport-updated'))
  trackPlaceMetric(place.place_id, 'checkin')
  showLocationNotice(`💮 ¡Sello de "${place.name}" añadido a tu Pasaporte Turístico!`, 4000)
}

const activateCouponInBox = (place?: PlaceItem | null) => {
  if (!place) return
  updateLiveClock()
  activeCouponTicketPlaceId.value = place.place_id
  trackPlaceMetric(place.place_id, 'checkin')
  if (!hasPassportStamp(place.place_id)) {
    stampPlaceInPassport(place)
  }
}

const contactPlaceWhatsApp = (place?: PlaceItem | null) => {
  if (!place) return
  trackPlaceMetric(place.place_id, 'whatsapp')
  const rawPhone = String(place.whatsapp || '573000000000').replace(/[^0-9]/g, '')
  const phone = rawPhone.startsWith('57') ? rawPhone : `57${rawPhone}`
  const benefitPart = place.offer_title
    ? ` y redimir el beneficio exclusivo: "${place.offer_title}" (Código: ${place.offer_code || 'ZPK-' + place.place_id})`
    : ''
  const text = `¡Hola ${place.name}! 👋 Los vi en la plataforma oficial *Zapatoqueando* 🥾✨ y me gustaría consultar disponibilidad / hacer un pedido${benefitPart}.`
  window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`, '_blank', 'noopener')
}

const toggleAudioGuide = (place?: PlaceItem | null) => {
  if (!('speechSynthesis' in window) || !place) {
    showLocationNotice('Tu navegador no soporta narración de voz.', 3500)
    return
  }
  if (isSpeakingAudio.value) {
    window.speechSynthesis.cancel()
    isSpeakingAudio.value = false
    return
  }
  window.speechSynthesis.cancel()
  const parts = [
    `${place.name}.`,
    place.category ? `Categoría: ${place.category}.` : '',
    place.specialty ? `Especialidad recomendada: ${place.specialty}.` : '',
    place.description || '',
    place.offer_title ? `Beneficio exclusivo en Zapatoqueando: ${place.offer_title}.` : ''
  ].filter(Boolean)
  const utterance = new SpeechSynthesisUtterance(parts.join(' '))
  utterance.lang = 'es-CO'
  utterance.rate = 1.0
  utterance.onend = () => {
    isSpeakingAudio.value = false
  }
  utterance.onerror = () => {
    isSpeakingAudio.value = false
  }
  isSpeakingAudio.value = true
  window.speechSynthesis.speak(utterance)
}

const stopAudioGuide = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  isSpeakingAudio.value = false
}

const closePlaceDrawer = () => {
  stopAudioGuide()
  selectedPlace.value = null
}

const openPartnerApplyForPlace = (place?: PlaceItem | null) => {
  partnerApplyForm.value = {
    businessName: place?.name || '',
    category: place?.category || 'Restaurantes',
    whatsapp: place?.whatsapp || '',
    specialty: place?.specialty || '',
    offerTitle: place?.offer_title || '10% de descuento mostrando la App Zapatoqueando'
  }
  showPartnerApplyModal.value = true
}

const submitPartnerApplication = () => {
  const f = partnerApplyForm.value
  const msg = `🤝 *SOLICITUD DE ALIANZA COMERCIAL - ZAPATOQUEANDO*\n\n🏪 *Negocio:* ${f.businessName}\n📂 *Categoría:* ${f.category}\n📱 *WhatsApp:* ${f.whatsapp}\n✨ *Especialidad:* ${f.specialty}\n🎁 *Beneficio para Turistas:* ${f.offerTitle}`
  showPartnerApplyModal.value = false
  showLocationNotice('¡Solicitud lista! Te conectamos por WhatsApp para activar tu Sello de Comercio Aliado.', 5000)
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
}

const calculateDistanceMeters = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const earthRadiusMeters = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return earthRadiusMeters * c
}

const formatDistanceFromMeters = (meters: number): string => {
  if (!Number.isFinite(meters) || meters <= 0) return '0 m'
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(1)} km`
}

const getDistanceFromUser = (place?: PlaceItem | null): string | null => {
  if (!userCoords.value || place?.location?.lat === null || place?.location?.lat === undefined || place?.location?.lng === null || place?.location?.lng === undefined) return null
  const meters = calculateDistanceMeters(
    userCoords.value.lat,
    userCoords.value.lng,
    Number(place.location.lat),
    Number(place.location.lng)
  )
  if (!Number.isFinite(meters)) return null
  return formatDistanceFromMeters(meters)
}

const clearGuideLine = () => {
  activeGuide.value = null
  if (guideLineLayer && map) {
    map.removeLayer(guideLineLayer)
    guideLineLayer = null
  }
}

const renderGuideLineOnMap = (shouldFitBounds = false) => {
  if (!map || !activeGuide.value) return
  if (guideLineLayer) {
    map.removeLayer(guideLineLayer)
    guideLineLayer = null
  }

  const originLat = userCoords.value ? userCoords.value.lat : PARQUE_PRINCIPAL_COORDS.lat
  const originLng = userCoords.value ? userCoords.value.lng : PARQUE_PRINCIPAL_COORDS.lng
  const targetLat = Number(activeGuide.value.targetLat)
  const targetLng = Number(activeGuide.value.targetLng)

  const meters = calculateDistanceMeters(originLat, originLng, targetLat, targetLng)
  const walkingMinutes = Math.max(1, Math.round(meters / 75))

  activeGuide.value = {
    ...activeGuide.value,
    fromGps: Boolean(userCoords.value),
    distanceLabel: formatDistanceFromMeters(meters),
    walkingMinutes
  }

  const group = L.layerGroup().addTo(map)
  guideLineLayer = group

  L.polyline(
    [
      [originLat, originLng],
      [targetLat, targetLng]
    ],
    {
      color: '#052e16',
      weight: 8,
      opacity: 0.75,
      lineCap: 'round'
    }
  ).addTo(group)

  L.polyline(
    [
      [originLat, originLng],
      [targetLat, targetLng]
    ],
    {
      color: '#fbbf24',
      weight: 4,
      opacity: 1,
      dashArray: '8, 10',
      lineCap: 'round'
    }
  ).addTo(group)

  if (!userCoords.value) {
    const originIcon = L.divIcon({
      className: 'guide-origin-marker',
      html: `<div style="background:#052e16;color:#fbbf24;font-weight:800;font-size:10px;padding:2px 7px;border-radius:9999px;border:1.5px solid #fbbf24;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.4);">🏛️ Parque Principal</div>`,
      iconSize: [110, 22],
      iconAnchor: [55, 11]
    })
    L.marker([originLat, originLng], { icon: originIcon }).addTo(group)
  }

  if (shouldFitBounds) {
    const bounds = L.latLngBounds([
      [originLat, originLng],
      [targetLat, targetLng]
    ])
    map.fitBounds(bounds, { padding: [70, 70], maxZoom: 18 })
  }
}

const drawWalkingGuideTo = (targetLat: number | null | undefined, targetLng: number | null | undefined, targetName?: string) => {
  if (!Number.isFinite(Number(targetLat)) || !Number.isFinite(Number(targetLng))) return
  activeGuide.value = {
    targetLat: Number(targetLat),
    targetLng: Number(targetLng),
    targetName: targetName || 'Destino',
    fromGps: Boolean(userCoords.value),
    distanceLabel: '0 m',
    walkingMinutes: 1
  }
  renderGuideLineOnMap(true)
}

const updateUserMapLayers = (lat: number, lng: number, accuracy: number, shouldCenter = false) => {
  if (!map) return
  const latLng: L.LatLngTuple = [lat, lng]
  const radius = Math.min(Math.max(accuracy || 25, 10), 250)

  if (!userAccuracyCircle) {
    userAccuracyCircle = L.circle(latLng, {
      radius,
      color: '#3b82f6',
      fillColor: '#3b82f6',
      fillOpacity: 0.14,
      weight: 1.5
    }).addTo(map)
  } else {
    userAccuracyCircle.setLatLng(latLng)
    userAccuracyCircle.setRadius(radius)
  }

  if (!userLocationMarker) {
    userLocationMarker = L.marker(latLng, {
      icon: createUserLocationIcon(),
      zIndexOffset: 1000
    }).addTo(map)
    userLocationMarker.bindPopup(
      `<div class="px-3 py-1 font-bold text-xs text-blue-900 whitespace-nowrap">📍 Tu ubicación actual</div>`,
      { closeButton: false, className: 'custom-minimal-popup', offset: [0, -6] }
    )
  } else {
    userLocationMarker.setLatLng(latLng)
  }

  const distToZapatoca = calculateDistanceMeters(lat, lng, 6.816801, -73.268689)
  const outsideBounds = zapatocaBounds ? !zapatocaBounds.contains(latLng) : distToZapatoca > 35000
  isUserOutsideZapatoca.value = outsideBounds

  if (activeGuide.value) {
    renderGuideLineOnMap(false)
  }

  if (shouldCenter) {
    if (outsideBounds) {
      map.setMaxBounds(undefined as unknown as L.LatLngBoundsExpression)
      map.setView(latLng, 15, { animate: false })
      const kmAway = (distToZapatoca / 1000).toFixed(1)
      showLocationNotice(
        `Estás a ${kmAway} km de Zapatoca. Usa el botón "📍 Volver a Zapatoca" para regresar al municipio.`,
        6500
      )
    } else {
      map.setView(latLng, Math.max(map.getZoom(), 17), { animate: true, duration: 0.6 })
      showLocationNotice('Ubicación GPS activa en tiempo real.', 3000)
    }
  }
}

const stopUserLocation = () => {
  if (geoWatchId !== null && 'geolocation' in navigator) {
    navigator.geolocation.clearWatch(geoWatchId)
    geoWatchId = null
  }
  isTrackingLocation.value = false
  isLocating.value = false
  userCoords.value = null
  if (map) {
    if (userLocationMarker) {
      map.removeLayer(userLocationMarker)
      userLocationMarker = null
    }
    if (userAccuracyCircle) {
      map.removeLayer(userAccuracyCircle)
      userAccuracyCircle = null
    }
    if (zapatocaBounds) {
      map.setMaxBounds(zapatocaBounds)
    }
  }
  isUserOutsideZapatoca.value = false
  if (activeGuide.value) {
    renderGuideLineOnMap(false)
  }
}

const toggleUserLocation = () => {
  if (!('geolocation' in navigator)) {
    showLocationNotice('Tu navegador no soporta geolocalización GPS.', 5000)
    return
  }

  if (isTrackingLocation.value && userCoords.value) {
    updateUserMapLayers(userCoords.value.lat, userCoords.value.lng, userCoords.value.accuracy, true)
    return
  }

  isLocating.value = true
  let isFirstFix = true

  geoWatchId = navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude, accuracy } = position.coords
      isLocating.value = false
      isTrackingLocation.value = true

      updateUserMapLayers(latitude, longitude, accuracy, isFirstFix)

      if (
        isFirstFix ||
        !userCoords.value ||
        calculateDistanceMeters(userCoords.value.lat, userCoords.value.lng, latitude, longitude) >= 1
      ) {
        userCoords.value = { lat: latitude, lng: longitude, accuracy }
        if (activeGuide.value) {
          renderGuideLineOnMap(false)
        }
      }

      isFirstFix = false
    },
    (err) => {
      isLocating.value = false
      if (err.code === 1) {
        showLocationNotice('Permiso de ubicación denegado. Actívalo en tu navegador para ver tu posición.', 6000)
      } else if (err.code === 2) {
        showLocationNotice('No se pudo determinar tu ubicación GPS actual.', 5000)
      } else {
        showLocationNotice('Tiempo de espera agotado al obtener tu señal GPS.', 5000)
      }
      stopUserLocation()
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 15000
    }
  )
}

const centerOnZapatoca = () => {
  if (!map) return
  map.setView([6.816801, -73.268689], 16, { animate: false })
  if (zapatocaBounds) {
    map.setMaxBounds(zapatocaBounds)
  }
}

const repeatedPosters = computed<PosterItem[]>(() => {
  if (!posters.value || posters.value.length === 0) return []
  const list = posters.value
  const minItems = 6
  const repeats = Math.max(2, Math.ceil(minItems / list.length))
  const result: PosterItem[] = []
  for (let i = 0; i < repeats; i++) {
    result.push(...list)
  }
  return result
})

const getPosterImage = (poster?: PosterItem | null): string => {
  return poster?.imageurl || poster?.image_url || '/hero-bg.jpeg'
}

const isPosterVideo = (poster?: PosterItem | null): boolean => {
  if (poster?.media_type === 'video') return true
  const clean = getPosterImage(poster).split('?')[0].trim().toLowerCase()
  return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov')
}

const openDirections = (place?: PlaceItem | null) => {
  if (!place) return
  stopAudioGuide()
  selectedPlace.value = null
  if (map && place.location && place.location.lat !== null && place.location.lng !== null) {
    drawWalkingGuideTo(place.location.lat, place.location.lng, place.name)
    setTimeout(() => {
      syncMarkersVisibility()
      if (markersLayer) {
        markersLayer.eachLayer((layer) => {
          const markerLayer = layer as L.Marker
          const ll = typeof markerLayer.getLatLng === 'function' ? markerLayer.getLatLng() : null
          if (
            ll &&
            Math.abs(ll.lat - Number(place.location?.lat)) < 0.00001 &&
            Math.abs(ll.lng - Number(place.location?.lng)) < 0.00001
          ) {
            markerLayer.openPopup()
          }
        })
      }
    }, 450)
  }
}

const openPosterDirections = (poster?: PosterItem | null) => {
  if (!poster) return
  selectedPoster.value = null

  if (poster.linked_place_id) {
    const exactPlace = places.value.find(
      p => String(p.place_id) === String(poster.linked_place_id)
    )
    if (exactPlace && exactPlace.location?.lat !== null && exactPlace.location?.lat !== undefined && exactPlace.location?.lng !== null && exactPlace.location?.lng !== undefined) {
      openPlaceDrawer(exactPlace)
      drawWalkingGuideTo(exactPlace.location.lat, exactPlace.location.lng, exactPlace.name)
      return
    }
  }

  const titleQuery = (poster.title || '').trim().toLowerCase()
  if (titleQuery) {
    const matchedPlace = places.value.find(
      p =>
        Boolean(p.name && p.name.toLowerCase().includes(titleQuery)) ||
        (titleQuery.includes((p.name || '').toLowerCase()) && (p.name || '').length > 3)
    )
    if (matchedPlace && matchedPlace.location?.lat !== null && matchedPlace.location?.lat !== undefined && matchedPlace.location?.lng !== null && matchedPlace.location?.lng !== undefined) {
      openPlaceDrawer(matchedPlace)
      drawWalkingGuideTo(matchedPlace.location.lat, matchedPlace.location.lng, matchedPlace.name)
      return
    }
  }
  if (map) {
    map.flyTo([6.816801, -73.268689], 17, { duration: 1.0 })
  }
}

const sharePlaceItem = async (place?: PlaceItem | null) => {
  if (!place) return
  const shareUrl = `${window.location.origin}/?place=${encodeURIComponent(place.place_id)}`
  const shareText = `📍 Mira "${place.name}" en Zapatoca (Zapatoqueando): ${place.offer_title ? '🎁 ' + place.offer_title : place.formatted_address || ''}`.trim()
  if (navigator.share) {
    try {
      await navigator.share({ title: place.name, text: shareText, url: shareUrl })
      return
    } catch {
      void 0
    }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`)
      showLocationNotice('Enlace del lugar copiado al portapapeles.', 3500)
      return
    } catch {
      void 0
    }
  }
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank', 'noopener')
}

const sharePosterItem = async (poster?: PosterItem | null) => {
  if (!poster) return
  const shareUrl = window.location.origin
  const shareText = `✨ Mira "${poster.title}" en Zapatoca (Zapatoqueando): ${poster.description || ''}`.trim()
  if (navigator.share) {
    try {
      await navigator.share({ title: poster.title, text: shareText, url: shareUrl })
      return
    } catch {
      void 0
    }
  }
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank', 'noopener')
}

const searchResults = computed<PlaceItem[]>(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return []
  return places.value.filter(p => {
    const matchName = Boolean(p.name && p.name.toLowerCase().includes(q))
    const matchCat = Boolean(p.category && p.category.toLowerCase().includes(q))
    const matchAddr = Boolean(p.formatted_address && p.formatted_address.toLowerCase().includes(q))
    const matchDesc = Boolean(p.description && p.description.toLowerCase().includes(q))
    const matchOffer = Boolean(p.offer_title && p.offer_title.toLowerCase().includes(q))
    const matchSpec = Boolean(p.specialty && p.specialty.toLowerCase().includes(q))
    return matchName || matchCat || matchAddr || matchDesc || matchOffer || matchSpec
  }).slice(0, 8)
})

const onSearchInput = () => {
  isSearchFocused.value = true
  updateMarkers()
  syncMarkersVisibility()
}

const openPlaceDrawer = (place?: PlaceItem | null) => {
  if (!place) return
  stopAudioGuide()
  activeCouponTicketPlaceId.value = null
  selectedPlace.value = place
  selectedPoster.value = null
  trackPlaceMetric(place.place_id, 'view')
}

const focusPlace = (place?: PlaceItem | null) => {
  if (map && place?.location && place.location.lat !== null && place.location.lng !== null) {
    map.flyTo([place.location.lat, place.location.lng], 17, {
      duration: 1.5
    })
  }
}

const selectSearchResult = (place: PlaceItem) => {
  isSearchFocused.value = false
  openPlaceDrawer(place)
  focusPlace(place)
}

const clearFilters = () => {
  searchQuery.value = ''
  activeCategories.value = []
  onlyWithBenefits.value = false
  activeCuratedPlanId.value = null
  onlySavedPlan.value = false
  showPlansPicker.value = false
  isSearchFocused.value = false
  updateMarkers()
  syncMarkersVisibility()
}

const setMobileExplorer = (open: boolean) => {
  isMobileExplorerOpen.value = Boolean(open)
  if (!open) {
    isMobileSheetTall.value = false
  }
  window.dispatchEvent(
    new CustomEvent('mobile-explorer-changed', { detail: { open: isMobileExplorerOpen.value } })
  )
}

const handleMobileExplorerSetEvent = (e: Event) => {
  const customEvent = e as CustomEvent<{ open?: boolean }>
  setMobileExplorer(Boolean(customEvent?.detail?.open))
}

const toggleDesktopExplorer = () => {
  isDesktopExplorerOpen.value = !isDesktopExplorerOpen.value
  setTimeout(() => {
    if (map) map.invalidateSize()
  }, 320)
}

watch(() => route.path, (newPath) => {
  if (newPath !== '/') {
    closePlaceDrawer()
    selectedPoster.value = null
    isSearchFocused.value = false
    setMobileExplorer(false)
  }
})

const activeCategories = ref<string[]>([])
const activeRouteBanner = ref<ActiveRouteBannerState | null>(null)
const routeNearbyPlaces = ref<PlaceItem[]>([])
const showRouteStops = ref(false)

const categories = [
  { name: 'Hospedajes', icon: '🏨', color: '#3b82f6' },
  { name: 'Restaurantes', icon: '🍽️', color: '#f97316' },
  { name: 'CafeBar', icon: '☕', color: '#8b5cf6' },
  { name: 'Fuentes de soda', icon: '🥤', color: '#06b6d4' },
  { name: 'Lugares turísticos', icon: '📸', color: '#ec4899' },
  { name: 'Puntos de interés', icon: '⭐', color: '#64748b' }
]

const getCategoryCount = (catName: string): number => {
  return places.value.filter(p => p.category === catName).length
}

const filterPlacePredicates = (p: PlaceItem): boolean => {
  const q = searchQuery.value.trim().toLowerCase()
  const matchesCategory = activeCategories.value.length === 0 || activeCategories.value.includes(p.category || '')
  const matchesBenefits = !onlyWithBenefits.value || Boolean(p.is_partner || p.offer_title)
  const matchesSavedPlan = !onlySavedPlan.value || isPlaceInPlan(p.place_id)
  const matchesCuratedPlan =
    !activeCuratedPlan.value ||
    activeCuratedPlan.value.categories.includes(p.category || '') ||
    Boolean(p.is_partner)
  const matchesQuery = !q || (
    Boolean(p.name && p.name.toLowerCase().includes(q)) ||
    Boolean(p.category && p.category.toLowerCase().includes(q)) ||
    Boolean(p.formatted_address && p.formatted_address.toLowerCase().includes(q)) ||
    Boolean(p.description && p.description.toLowerCase().includes(q)) ||
    Boolean(p.offer_title && p.offer_title.toLowerCase().includes(q)) ||
    Boolean(p.specialty && p.specialty.toLowerCase().includes(q))
  )
  return matchesCategory && matchesBenefits && matchesSavedPlan && matchesCuratedPlan && matchesQuery
}

const explorerPlacesList = computed<PlaceItem[]>(() => {
  const filtered = places.value.filter(filterPlacePredicates)
  return [...filtered].sort((a, b) => {
    if (userCoords.value && a.location?.lat !== null && a.location?.lat !== undefined && b.location?.lat !== null && b.location?.lat !== undefined) {
      const distA = calculateDistanceMeters(
        userCoords.value.lat,
        userCoords.value.lng,
        Number(a.location.lat),
        Number(a.location.lng)
      )
      const distB = calculateDistanceMeters(
        userCoords.value.lat,
        userCoords.value.lng,
        Number(b.location.lat),
        Number(b.location.lng)
      )
      return distA - distB
    }
    const partnerDiff = Number(Boolean(b.is_partner || b.offer_title)) - Number(Boolean(a.is_partner || a.offer_title))
    if (partnerDiff !== 0) return partnerDiff
    return Number(b.rating || 0) - Number(a.rating || 0)
  })
})

const filteredPlacesCount = computed(() => {
  return explorerPlacesList.value.length
})

const previewPlaceOnMap = (place?: PlaceItem | null) => {
  if (!map || !place?.place_id) return
  const marker = placeMarkersById.get(String(place.place_id))
  if (marker && markersLayer && map.hasLayer(markersLayer)) {
    marker.openPopup()
  }
}

const selectExplorerPlace = (place?: PlaceItem | null) => {
  if (!place) return
  openPlaceDrawer(place)
  focusPlace(place)
}

const trackRouteMetric = (routeId: number | string | null | undefined, metric: 'view' | 'start' = 'view') => {
  const numericId = Number(routeId)
  if (!Number.isInteger(numericId) || numericId <= 0) return
  fetch(`/api/routes/${numericId}/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metric })
  }).catch(() => {})
}

const hasActiveFilter = computed(() => {
  return (
    activeCategories.value.length > 0 ||
    searchQuery.value.trim().length > 0 ||
    onlyWithBenefits.value ||
    Boolean(activeCuratedPlanId.value) ||
    onlySavedPlan.value
  )
})

const toggleBenefitsFilter = () => {
  onlyWithBenefits.value = !onlyWithBenefits.value
  updateMarkers()
  syncMarkersVisibility()
  if (onlyWithBenefits.value && map && map.getZoom() < 16) {
    map.setView([6.816801, -73.268689], 16, { animate: true, duration: 0.8 })
  }
}

const toggleOnlySavedPlan = () => {
  onlySavedPlan.value = !onlySavedPlan.value
  updateMarkers()
  syncMarkersVisibility()
  if (onlySavedPlan.value && map && map.getZoom() < 16) {
    map.setView([6.816801, -73.268689], 16, { animate: true, duration: 0.8 })
  }
}

const selectCuratedPlan = (planId: string) => {
  activeCuratedPlanId.value = activeCuratedPlanId.value === planId ? null : planId
  showPlansPicker.value = false
  const chosen = curatedPlans.find(p => p.id === activeCuratedPlanId.value)
  if (chosen?.enableTrails) {
    showAllTrails.value = true
    renderAllTrailsInMap()
  }
  updateMarkers()
  syncMarkersVisibility()
  if (activeCuratedPlanId.value && map) {
    map.setView([6.816801, -73.268689], 16, { animate: true, duration: 0.8 })
  }
}

const toggleShowAllTrails = () => {
  showAllTrails.value = !showAllTrails.value
  renderAllTrailsInMap()
}

const syncMarkersVisibility = () => {
  if (!map || !markersLayer) return
  const zoom = map.getZoom()
  if (zoom >= 16 || hasActiveFilter.value) {
    if (!map.hasLayer(markersLayer)) map.addLayer(markersLayer)
    if (zapatocaMarker && map.hasLayer(zapatocaMarker)) map.removeLayer(zapatocaMarker)
    if (laFuenteMarker && map.hasLayer(laFuenteMarker)) map.removeLayer(laFuenteMarker)
  } else {
    if (map.hasLayer(markersLayer)) map.removeLayer(markersLayer)
    if (zapatocaMarker && !map.hasLayer(zapatocaMarker)) zapatocaMarker.addTo(map)
    if (laFuenteMarker && !map.hasLayer(laFuenteMarker)) laFuenteMarker.addTo(map)
  }
}

const toggleCategory = (category: string) => {
  const index = activeCategories.value.indexOf(category)
  if (index === -1) {
    activeCategories.value.push(category)
  } else {
    activeCategories.value.splice(index, 1)
  }
  updateMarkers()
  syncMarkersVisibility()
  if (activeCategories.value.length > 0 && map && map.getZoom() < 16) {
    map.setView([6.816801, -73.268689], 16, { animate: true, duration: 0.8 })
  }
}

const getCategoryColor = (category?: string): string => {
  const cat = categories.find(c => c.name === category)
  return cat ? cat.color : '#eab308'
}

window.openPlaceSidebar = (placeId: string | number) => {
  const found = places.value.find(p => String(p.place_id) === String(placeId))
  if (found) {
    openPlaceDrawer(found)
    if (map && found.location && found.location.lat !== null && found.location.lng !== null) {
      map.panTo([found.location.lat, found.location.lng], { animate: true, duration: 1 })
    }
  }
}

const escapeHtml = (value: unknown): string => {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const renderPlanCircuitLine = (filteredPlaces: PlaceItem[]) => {
  if (planCircuitLayer && map) {
    map.removeLayer(planCircuitLayer)
    planCircuitLayer = null
  }
  if (!map || (!onlySavedPlan.value && !activeCuratedPlanId.value)) return
  const validCoords: L.LatLngTuple[] = filteredPlaces
    .filter(p => p.location && Number.isFinite(Number(p.location.lat)) && Number.isFinite(Number(p.location.lng)))
    .slice(0, 8)
    .map((p): L.LatLngTuple => [Number(p.location?.lat), Number(p.location?.lng)])
  if (validCoords.length < 2) return

  planCircuitLayer = L.polyline(validCoords, {
    color: '#f59e0b',
    weight: 3,
    opacity: 0.85,
    dashArray: '6, 8'
  }).addTo(map)
}

const updateMarkers = () => {
  if (!markersLayer) return
  const targetMarkersLayer = markersLayer
  targetMarkersLayer.clearLayers()
  placeMarkersById.clear()

  const filteredPlaces = places.value.filter(filterPlacePredicates)
  renderPlanCircuitLine(filteredPlaces)

  filteredPlaces.forEach(place => {
    if (place.location && place.location.lat !== null && place.location.lng !== null) {
      const markerColor = getCategoryColor(place.category)
      const isPartner = Boolean(place.is_partner || place.offer_title)
      const marker = L.marker([place.location.lat, place.location.lng], {
        icon: createMinimalDot(markerColor, isPartner),
        zIndexOffset: isPartner ? 300 : 0
      }).addTo(targetMarkersLayer)

      placeMarkersById.set(String(place.place_id), marker)

      const safePlaceId = escapeHtml(place.place_id)
      const safeImageUrl = escapeHtml(place.image_url || '/logo.png')
      const safePlaceName = escapeHtml(place.name)
      const safeOffer = place.offer_title ? `<div class="text-[10px] font-extrabold text-amber-700 truncate">🎁 ${escapeHtml(place.offer_title)}</div>` : ''
      const popupContent = `
        <div onclick="window.openPlaceSidebar('${safePlaceId}')" class="flex items-center gap-2.5 pr-3 cursor-pointer">
          <div class="w-9 h-9 shrink-0 rounded-full overflow-hidden border-2 ${isPartner ? 'border-amber-400' : 'border-white'} shadow-sm bg-gray-100">
            <img src="${safeImageUrl}" alt="${safePlaceName}" class="w-full h-full object-cover" />
          </div>
          <div class="min-w-0">
            <div class="font-extrabold text-emerald-950 text-xs whitespace-nowrap flex items-center gap-1">
              ${isPartner ? '<span class="text-amber-500">★</span>' : ''}
              <span>${safePlaceName}</span>
            </div>
            ${safeOffer}
          </div>
        </div>
      `
      marker.bindPopup(popupContent, {
        closeButton: false,
        className: 'custom-minimal-popup',
        offset: [0, -5]
      })

      marker.on('mouseover', () => {
        marker.openPopup()
      })
      marker.on('mouseout', () => {
        marker.closePopup()
      })
      marker.on('click', () => {
        window.openPlaceSidebar?.(place.place_id)
      })
    }
  })
}

interface PatchedGridLayerPrototype {
  _patchedEdgeBuffer?: boolean
  _getTiledPixelBounds: (center: L.LatLngExpression, zoom?: number, tileZoom?: number) => L.Bounds
}

type StreetPolylineLayer = L.Polyline & {
  setText?: (
    text: string,
    options: {
      center?: boolean
      offset?: number
      attributes?: Record<string, string>
    }
  ) => void
}

const initMap = () => {
  if (map) {
    map.remove()
  }

  const bounds = L.latLngBounds(
    [6.50, -73.60],
    [7.10, -72.90]
  )
  zapatocaBounds = bounds

  const gridProto = L.GridLayer.prototype as unknown as PatchedGridLayerPrototype
  if (!gridProto._patchedEdgeBuffer) {
    const originalGetBounds = gridProto._getTiledPixelBounds
    L.GridLayer.include({
      _patchedEdgeBuffer: true,
      _getTiledPixelBounds: function (
        this: L.GridLayer & { options: L.GridLayerOptions & { edgeBufferTiles?: number } },
        center: L.LatLngExpression,
        zoom?: number,
        tileZoom?: number
      ) {
        let pixelBounds = originalGetBounds.call(this, center, zoom, tileZoom)
        const edgeBufferTiles = this.options.edgeBufferTiles || 0
        if (edgeBufferTiles > 0 && pixelBounds.min && pixelBounds.max) {
          const pixelEdgeBuffer = this.getTileSize().multiplyBy(edgeBufferTiles)
          pixelBounds = new L.Bounds(
            pixelBounds.min.subtract(pixelEdgeBuffer),
            pixelBounds.max.add(pixelEdgeBuffer)
          )
        }
        return pixelBounds
      }
    })
  }

  const mapInstance = L.map('osm-map', {
    zoomControl: false,
    maxBounds: bounds,
    maxBoundsViscosity: 0.8,
    minZoom: 10,
    maxZoom: 22,
    fadeAnimation: false,
    zoomAnimation: true,
    markerZoomAnimation: true
  }).setView([6.816801, -73.268689], 15)
  map = mapInstance

  L.control.zoom({
    position: 'topright'
  }).addTo(mapInstance)

  L.tileLayer('/map-cache/{z}/{x}/{y}.jpg', {
    maxZoom: 22,
    maxNativeZoom: 19,
    attribution: ' Zapatoqueando Map Cache',
    keepBuffer: 4,
    edgeBufferTiles: 1,
    updateWhenIdle: true,
    updateWhenZooming: false
  } as L.TileLayerOptions & { edgeBufferTiles: number }).addTo(mapInstance)

  mapInstance.on('movestart', () => {
    isMapMoving.value = true
  })
  mapInstance.on('moveend', () => {
    isMapMoving.value = false
  })

  markersLayer = L.featureGroup()
  if (mapInstance.getZoom() >= 16 || hasActiveFilter.value) {
    markersLayer.addTo(mapInstance)
  }

  const customIcon = L.divIcon({
    className: 'zapatoca-main-marker',
    html: `<div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
             <div style="font-size: 28px; line-height: 1; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">📍</div>
             <div style="background-color: rgba(255,255,255,0.95); color: #052e16; padding: 3px 8px; border-radius: 6px; font-weight: bold; font-size: 12px; margin-top: 2px; white-space: nowrap; box-shadow: 0 1px 3px rgba(0,0,0,0.3);">Zapatoca</div>
           </div>`,
    iconSize: [80, 60],
    iconAnchor: [40, 30]
  })
  zapatocaMarker = L.marker([6.816801, -73.268689], { icon: customIcon })

  zapatocaMarker.on('click', () => {
    map?.setView([6.816801, -73.268689], 16, { animate: true, duration: 1 })
  })

  const laFuenteIcon = L.divIcon({
    className: 'la-fuente-main-marker',
    html: `<div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
             <div style="font-size: 28px; line-height: 1; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">📍</div>
             <div style="background-color: rgba(255,255,255,0.95); color: #064e3b; padding: 3px 8px; border-radius: 6px; font-weight: bold; font-size: 12px; margin-top: 2px; white-space: nowrap; box-shadow: 0 1px 3px rgba(0,0,0,0.3);">La Fuente</div>
           </div>`,
    iconSize: [80, 60],
    iconAnchor: [40, 30]
  })
  laFuenteMarker = L.marker([6.7075, -73.2804], { icon: laFuenteIcon })

  laFuenteMarker.on('click', () => {
    map?.setView([6.7075, -73.2804], 16, { animate: true, duration: 1 })
  })

  if (mapInstance.getZoom() < 16 && !hasActiveFilter.value) {
    zapatocaMarker.addTo(mapInstance)
    laFuenteMarker.addTo(mapInstance)
  }

  mapInstance.on('zoomend', () => {
    if (!map) return
    const zoom = map.getZoom()
    const mapContainer = document.getElementById('osm-map')

    if (streetsLayer) {
      streetsLayer.eachLayer(layer => {
        const pathLayer = layer as L.Path
        if (typeof pathLayer.setStyle === 'function') {
          pathLayer.setStyle({
            weight: zoom >= 17 ? 4 : (zoom >= 15 ? 2 : 1)
          })
        }
      })
    }

    syncMarkersVisibility()

    if (mapContainer) {
      if (zoom < 16) {
        mapContainer.classList.add('map-zoomed-out')
      } else {
        mapContainer.classList.remove('map-zoomed-out')
      }
    }
  })

  setTimeout(() => {
    if (map) map.invalidateSize()
  }, 100)
}

const addMarkers = () => {
  if (!map || !markersLayer) return
  updateMarkers()
}

const isLatLngPoint = (pt: unknown): pt is L.LatLng => {
  return Boolean(pt && typeof pt === 'object' && 'lat' in pt && 'lng' in pt)
}

const loadStreets = async () => {
  if (!map) return
  try {
    const response = await fetch('/api/streets')
    const data = await response.json()

    if (data.type === 'FeatureCollection' && Array.isArray(data.features) && data.features.length > 0) {
      streetsLayer = L.geoJSON(data, {
        style: () => {
          const currentZoom = map ? map.getZoom() : 17
          return {
            color: '#e5e7eb',
            weight: currentZoom >= 17 ? 4 : (currentZoom >= 15 ? 2 : 1),
            opacity: 0.7
          }
        }
      }).addTo(map)

      streetsLayer.eachLayer((rawLayer) => {
        const layer = rawLayer as StreetPolylineLayer
        const streetName = layer.feature?.properties?.name
        if (streetName) {
          if (typeof layer.getLatLngs === 'function') {
            const latlngs = layer.getLatLngs()
            const reverseSegment = (pts: L.LatLng[]) => {
              if (pts.length > 0 && isLatLngPoint(pts[0])) {
                const start = pts[0]
                const end = pts[pts.length - 1]
                if (start.lng > end.lng || (start.lng === end.lng && start.lat > end.lat)) {
                  pts.reverse()
                }
              }
            }
            if (Array.isArray(latlngs) && latlngs.length > 0) {
              if (isLatLngPoint(latlngs[0])) {
                reverseSegment(latlngs as L.LatLng[])
              } else {
                (latlngs as L.LatLng[][]).forEach(segment => {
                  if (Array.isArray(segment)) {
                    reverseSegment(segment)
                  }
                })
              }
              layer.setLatLngs(latlngs)
            }
          }

          if (typeof layer.setText === 'function') {
            layer.setText(streetName, {
              center: true,
              offset: 3,
              attributes: {
                class: 'street-svg-text'
              }
            })
          }
        }
      })

      const mapEl = document.getElementById('osm-map')
      if (map && mapEl && map.getZoom() < 16) {
        mapEl.classList.add('map-zoomed-out')
      }
    }
  } catch (err) {
    console.error('Error fetching streets:', err)
  }
}

const clearActiveRouteSegmentsLayer = () => {
  if (activeRouteSegmentsLayer && map) {
    map.removeLayer(activeRouteSegmentsLayer)
    activeRouteSegmentsLayer = null
  }
}

const drawMultiColorRouteFeature = (
  coords: [number, number][],
  segments: RouteSegmentItem[] | undefined,
  routeName: string | undefined,
  targetLayerGroup: L.LayerGroup | null
) => {
  if (!Array.isArray(coords) || coords.length < 2 || !targetLayerGroup) return
  for (let i = 0; i < coords.length - 1; i++) {
    const [lng1, lat1] = coords[i]
    const [lng2, lat2] = coords[i + 1]
    const segMeta = Array.isArray(segments) && segments[i] ? segments[i] : null
    const segDiff = segMeta?.difficulty || 'Fácil'
    const segColor = segMeta?.color || DIFFICULTY_COLORS[segDiff] || '#eab308'
    const segMeters = calculateDistanceMeters(lat1, lng1, lat2, lng2)

    L.polyline(
      [
        [lat1, lng1],
        [lat2, lng2]
      ],
      {
        color: '#052e16',
        weight: 9,
        opacity: 0.85,
        lineCap: 'round',
        lineJoin: 'round'
      }
    ).addTo(targetLayerGroup)

    const segLine = L.polyline(
      [
        [lat1, lng1],
        [lat2, lng2]
      ],
      {
        color: segColor,
        weight: 5.5,
        opacity: 1,
        lineCap: 'round',
        lineJoin: 'round'
      }
    ).addTo(targetLayerGroup)

    segLine.bindPopup(
      `<div class="px-3 py-1 text-xs font-extrabold text-emerald-950 whitespace-nowrap">🥾 ${escapeHtml(routeName || 'Sendero')} · Tramo #${i + 1}: <span style="color:${segColor}">${escapeHtml(segDiff)}</span> (${formatDistanceFromMeters(segMeters)})</div>`,
      { closeButton: false, className: 'custom-minimal-popup' }
    )
  }
}

const renderAllTrailsInMap = () => {
  clearActiveRouteSegmentsLayer()
  if (!map) return
  const layerGroup = L.layerGroup().addTo(map)
  activeRouteSegmentsLayer = layerGroup

  if (currentSelectedRouteId || currentSelectedRouteName) {
    const feature = allRoutesFeatures.value.find(f => {
      const props = f.properties
      return (
        (currentSelectedRouteId && props?.id === currentSelectedRouteId) ||
        (currentSelectedRouteName && props?.name === currentSelectedRouteName)
      )
    })
    if (feature) {
      const coords = feature.geometry?.coordinates || []
      const segments = feature.properties?.segments || feature.geometry?.segments || []
      drawMultiColorRouteFeature(coords, segments, feature.properties?.name, layerGroup)
      return
    }
  }

  if (showAllTrails.value) {
    allRoutesFeatures.value.forEach(f => {
      const coords = f.geometry?.coordinates || []
      const segments = f.properties?.segments || f.geometry?.segments || []
      drawMultiColorRouteFeature(coords, segments, f.properties?.name, layerGroup)
    })
  }
}

const applyRoutesGeoJson = (data: { type?: string; features?: RouteGeoJsonFeature[] }) => {
  if (!map || data?.type !== 'FeatureCollection') return
  allRoutesFeatures.value = Array.isArray(data.features) ? data.features : []
  if (routesLayer) {
    map.removeLayer(routesLayer)
    routesLayer = null
  }
  renderAllTrailsInMap()
}

let realtimeSyncInterval: ReturnType<typeof setInterval> | null = null
let lastPlacesSnapshot = ''
let lastPostersSnapshot = ''
let lastRoutesSnapshot = ''

const loadRoutes = async () => {
  if (!map) return
  try {
    const response = await fetch('/api/routes', { cache: 'no-store' })
    const data: { type?: string; features?: RouteGeoJsonFeature[] } = await response.json()
    lastRoutesSnapshot = JSON.stringify(data.features || [])
    applyRoutesGeoJson(data)
  } catch (err) {
    console.error('Error fetching routes:', err)
  }
}

const loadBoundary = async () => {
  if (!map) return
  try {
    const response = await fetch('/zapatoca_boundary.geojson')
    if (!response.ok) throw new Error('No boundary data found')
    const data = await response.json()

    if (map && data.type === 'FeatureCollection' && Array.isArray(data.features) && data.features.length > 0) {
      L.geoJSON(data, {
        filter: (feature) => {
          return feature.geometry.type !== 'Point' && feature.geometry.type !== 'MultiPoint'
        },
        style: () => {
          return {
            color: '#3b82f6',
            weight: 4,
            opacity: 0.6,
            fillColor: '#3b82f6',
            fillOpacity: 0.05
          }
        }
      }).addTo(map)
    }
  } catch (err) {
    console.error('Error fetching boundary:', err)
  }
}

const refreshMapData = async () => {
  if (document.hidden) return
  try {
    const [postersResponse, placesResponse, routesResponse] = await Promise.all([
      fetch('/api/posters', { cache: 'no-store' }).catch(() => null),
      fetch('/api/places', { cache: 'no-store' }).catch(() => null),
      fetch('/api/routes', { cache: 'no-store' }).catch(() => null)
    ])

    if (postersResponse && postersResponse.ok) {
      const postersData: { message?: string; data?: PosterItem[] } = await postersResponse.json()
      if (postersData.message === 'success' && Array.isArray(postersData.data)) {
        const nextPostersJson = JSON.stringify(postersData.data)
        if (nextPostersJson !== lastPostersSnapshot) {
          lastPostersSnapshot = nextPostersJson
          posters.value = postersData.data
          if (selectedPoster.value) {
            const currentPosterId = selectedPoster.value.id
            const updatedPoster = postersData.data.find(p => p.id === currentPosterId)
            selectedPoster.value = updatedPoster || null
          }
        }
      }
    }

    if (placesResponse && placesResponse.ok) {
      const data: { message?: string; data?: PlaceItem[] } = await placesResponse.json()
      if (data.message === 'success' && Array.isArray(data.data)) {
        const nextPlacesJson = JSON.stringify(data.data)
        if (nextPlacesJson !== lastPlacesSnapshot) {
          lastPlacesSnapshot = nextPlacesJson
          places.value = data.data
          addMarkers()
          syncMarkersVisibility()
          if (selectedPlace.value) {
            const currentPlaceId = selectedPlace.value.place_id
            const updatedPlace = data.data.find(
              p => String(p.place_id) === String(currentPlaceId)
            )
            selectedPlace.value = updatedPlace || null
          }
        }
      }
    }

    if (routesResponse && routesResponse.ok) {
      const routesData: { type?: string; features?: RouteGeoJsonFeature[] } = await routesResponse.json()
      if (routesData.type === 'FeatureCollection' && Array.isArray(routesData.features)) {
        const nextRoutesJson = JSON.stringify(routesData.features)
        if (nextRoutesJson !== lastRoutesSnapshot) {
          lastRoutesSnapshot = nextRoutesJson
          applyRoutesGeoJson(routesData)
        }
      }
    }
  } catch {
    return
  }
}

let routeEndpointsLayer: L.LayerGroup | null = null
let activeRouteBounds: L.LatLngBounds | null = null
let startEndpointMarker: L.Marker | null = null

const handleOpenPassportEvent = () => {
  showPassportModal.value = true
}

const handleOpenPartnerApplyEvent = () => {
  showPartnerApplyModal.value = true
}

const clearRouteEndpoints = () => {
  startEndpointMarker = null
  if (routeEndpointsLayer && map) {
    map.removeLayer(routeEndpointsLayer)
    routeEndpointsLayer = null
  }
}

const renderRouteEndpoints = (coords: [number, number][], routeName?: string) => {
  clearRouteEndpoints()
  if (!map || !Array.isArray(coords) || coords.length < 2) return
  const layerGroup = L.layerGroup().addTo(map)
  routeEndpointsLayer = layerGroup

  const [startLng, startLat] = coords[0]
  const [endLng, endLat] = coords[coords.length - 1]

  const startIcon = L.divIcon({
    className: 'route-endpoint-marker',
    html: `<div style="background:#059669;color:#fff;font-weight:800;font-size:10px;padding:2px 7px;border-radius:9999px;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.35);white-space:nowrap;">🟢 Inicio</div>`,
    iconSize: [64, 22],
    iconAnchor: [32, 11]
  })

  const endIcon = L.divIcon({
    className: 'route-endpoint-marker',
    html: `<div style="background:#e11d48;color:#fff;font-weight:800;font-size:10px;padding:2px 7px;border-radius:9999px;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.35);white-space:nowrap;">🏁 Meta</div>`,
    iconSize: [60, 22],
    iconAnchor: [30, 11]
  })

  startEndpointMarker = L.marker([startLat, startLng], { icon: startIcon, zIndexOffset: 900 })
    .bindPopup(`<div class="px-3 py-1 font-bold text-xs text-emerald-950">🟢 Punto de partida: ${escapeHtml(routeName || 'Ruta')}</div>`, { closeButton: false, className: 'custom-minimal-popup' })
    .addTo(layerGroup)

  L.marker([endLat, endLng], { icon: endIcon, zIndexOffset: 900 })
    .bindPopup(`<div class="px-3 py-1 font-bold text-xs text-rose-900">🏁 Meta: ${escapeHtml(routeName || 'Ruta')}</div>`, { closeButton: false, className: 'custom-minimal-popup' })
    .addTo(layerGroup)
}

const computeNearbyPlacesForRoute = (coords: [number, number][]) => {
  if (!Array.isArray(coords) || coords.length === 0 || places.value.length === 0) {
    routeNearbyPlaces.value = []
    return
  }
  const start = coords[0]
  const end = coords[coords.length - 1]
  const matches = places.value.filter(p => {
    const pLat = Number(p.location?.lat)
    const pLng = Number(p.location?.lng)
    if (!Number.isFinite(pLat) || !Number.isFinite(pLng)) return false
    const dStart = calculateDistanceMeters(start[1], start[0], pLat, pLng)
    const dEnd = calculateDistanceMeters(end[1], end[0], pLat, pLng)
    return dStart <= 750 || dEnd <= 750
  })
  matches.sort((a, b) => Number(Boolean(b.is_partner || b.offer_title)) - Number(Boolean(a.is_partner || a.offer_title)))
  routeNearbyPlaces.value = matches.slice(0, 6)
}

const getRouteMapPadding = (): L.FitBoundsOptions => {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  if (isMobile) {
    return {
      paddingTopLeft: [24, 150],
      paddingBottomRight: [24, 95]
    }
  }
  return {
    paddingTopLeft: [isDesktopExplorerOpen.value ? 440 : 60, 95],
    paddingBottomRight: [60, 60]
  }
}

const centerActiveRoute = () => {
  if (map && activeRouteBounds) {
    map.fitBounds(activeRouteBounds, getRouteMapPadding())
  }
}

const openActiveRouteStart = () => {
  if (!map || !activeRouteBanner.value?.startCoord) return
  if (activeRouteBanner.value.id) {
    trackRouteMetric(activeRouteBanner.value.id, 'start')
  }
  const [lng, lat] = activeRouteBanner.value.startCoord
  drawWalkingGuideTo(lat, lng, `Inicio: ${activeRouteBanner.value.name || 'Sendero'}`)
  if (startEndpointMarker) {
    setTimeout(() => {
      if (startEndpointMarker) startEndpointMarker.openPopup()
    }, 350)
  }
}

const applySelectedRoutePayload = (selectedRoute?: Partial<RouteViewModel> | null) => {
  if (!selectedRoute) return
  currentSelectedRouteId = selectedRoute.id || selectedRoute.route_id || null
  currentSelectedRouteName = selectedRoute.name || null
  if (!map) return

  const matchedFeature = allRoutesFeatures.value.find(f => {
    const props = f.properties
    return (
      (currentSelectedRouteId && props?.id === currentSelectedRouteId) ||
      (currentSelectedRouteName && props?.name === currentSelectedRouteName)
    )
  })

  const props = matchedFeature?.properties || selectedRoute
  const coords: [number, number][] = matchedFeature?.geometry?.coordinates || selectedRoute.coordinates || []
  const rawBreakdown = props.difficulty_breakdown || selectedRoute.difficulty_breakdown || []
  const difficulty_breakdown: DifficultyBreakdownItem[] = rawBreakdown.map(b => ({
    ...b,
    percent: b.percentage ?? b.percent ?? 100,
    percentage: b.percentage ?? b.percent ?? 100
  }))

  showRouteStops.value = false
  setMobileExplorer(false)
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    showCategoryChips.value = false
  }

  const resolvedRouteId = props.id || selectedRoute.id || selectedRoute.route_id
  if (resolvedRouteId) {
    trackRouteMetric(resolvedRouteId, 'view')
  }

  activeRouteBanner.value = {
    id: resolvedRouteId,
    name: props.name || selectedRoute.name || 'Sendero',
    difficulty: props.difficulty || selectedRoute.difficulty || 'Fácil',
    color: props.color || selectedRoute.color || '#eab308',
    distance_label: selectedRoute.distance_label || props.distance_label || '',
    duration: selectedRoute.duration ?? props.duration,
    difficulty_breakdown,
    startCoord: coords.length > 0 ? coords[0] : (selectedRoute.startCoord || null)
  }

  renderAllTrailsInMap()
  renderRouteEndpoints(coords, props.name || selectedRoute.name)
  computeNearbyPlacesForRoute(coords)

  if (coords.length >= 2) {
    const latLngs: L.LatLngTuple[] = coords.map(([lng, lat]) => [lat, lng])
    activeRouteBounds = L.latLngBounds(latLngs)
    map.fitBounds(activeRouteBounds, getRouteMapPadding())
  }
}

const handleRouteSelected = (e: Event) => {
  const customEvent = e as CustomEvent<RouteViewModel>
  applySelectedRoutePayload(customEvent.detail)
}

const handleRouteFocusStart = (e: Event) => {
  const customEvent = e as CustomEvent<RouteViewModel>
  const ruta = customEvent.detail
  if (!ruta) return
  applySelectedRoutePayload(ruta)
  const targetId = ruta.id || ruta.route_id
  if (targetId) {
    trackRouteMetric(targetId, 'start')
  }
  if (map && Array.isArray(ruta.startCoord) && ruta.startCoord.length >= 2) {
    const [lng, lat] = ruta.startCoord
    drawWalkingGuideTo(lat, lng, `Inicio: ${ruta.name || 'Sendero'}`)
    if (startEndpointMarker) {
      setTimeout(() => {
        if (startEndpointMarker) startEndpointMarker.openPopup()
      }, 350)
    }
  }
}

const handlePosterLocateOnMap = (e: Event) => {
  const customEvent = e as CustomEvent<PosterItem>
  const poster = customEvent.detail
  if (!poster) return
  openPosterDirections(poster)
}

const clearSelectedRoute = () => {
  window.dispatchEvent(new CustomEvent('route-unselected'))
}

const handleRouteUnselected = () => {
  currentSelectedRouteId = null
  currentSelectedRouteName = null
  activeRouteBanner.value = null
  activeRouteBounds = null
  routeNearbyPlaces.value = []
  showRouteStops.value = false
  clearRouteEndpoints()
  renderAllTrailsInMap()
}

onMounted(async () => {
  loadLocalTouristState()
  updateLiveClock()
  liveClockInterval = setInterval(updateLiveClock, 1000)

  await nextTick()
  initMap()

  try {
    await refreshMapData()

    await Promise.all([
      loadStreets(),
      loadRoutes(),
      loadBoundary()
    ])

    const placeQueryId = route.query?.place
    if (placeQueryId) {
      const targetPlace = places.value.find(p => String(p.place_id) === String(placeQueryId))
      if (targetPlace) {
        openPlaceDrawer(targetPlace)
        focusPlace(targetPlace)
      }
    }
  } catch (err) {
    console.error('Error fetching data:', err)
    error.value = 'Error de conexión con el servidor.'
  } finally {
    loading.value = false
  }

  window.addEventListener('route-selected', handleRouteSelected)
  window.addEventListener('route-unselected', handleRouteUnselected)
  window.addEventListener('route-focus-start', handleRouteFocusStart)
  window.addEventListener('poster-locate-on-map', handlePosterLocateOnMap)
  window.addEventListener('open-passport-modal', handleOpenPassportEvent)
  window.addEventListener('open-partner-apply-modal', handleOpenPartnerApplyEvent)
  window.addEventListener('mobile-explorer-set', handleMobileExplorerSetEvent)
  window.addEventListener('focus', refreshMapData)
  realtimeSyncInterval = setInterval(refreshMapData, 8000)
})

onBeforeUnmount(() => {
  stopAudioGuide()
  window.removeEventListener('route-selected', handleRouteSelected)
  window.removeEventListener('route-unselected', handleRouteUnselected)
  window.removeEventListener('route-focus-start', handleRouteFocusStart)
  window.removeEventListener('poster-locate-on-map', handlePosterLocateOnMap)
  window.removeEventListener('open-passport-modal', handleOpenPassportEvent)
  window.removeEventListener('open-partner-apply-modal', handleOpenPartnerApplyEvent)
  window.removeEventListener('mobile-explorer-set', handleMobileExplorerSetEvent)
  window.removeEventListener('focus', refreshMapData)
  delete window.openPlaceSidebar
  clearRouteEndpoints()
  clearGuideLine()
  clearActiveRouteSegmentsLayer()
  if (liveClockInterval) {
    clearInterval(liveClockInterval)
    liveClockInterval = null
  }
  if (realtimeSyncInterval) {
    clearInterval(realtimeSyncInterval)
    realtimeSyncInterval = null
  }
  if (geoWatchId !== null && 'geolocation' in navigator) {
    navigator.geolocation.clearWatch(geoWatchId)
    geoWatchId = null
  }
  if (locationNoticeTimeout) {
    clearTimeout(locationNoticeTimeout)
    locationNoticeTimeout = null
  }
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

:deep(.user-gps-marker) {
  background: transparent;
  border: none;
}
:deep(.gps-marker-wrapper) {
  position: relative;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}
:deep(.gps-core-dot) {
  width: 14px;
  height: 14px;
  border-radius: 9999px;
  background-color: #2563eb;
  border: 2.5px solid #ffffff;
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.6);
  z-index: 2;
}
:deep(.gps-pulse-ring) {
  position: absolute;
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  background-color: rgba(59, 130, 246, 0.45);
  animation: gps-pulse 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
  z-index: 1;
}
@keyframes gps-pulse {
  0% {
    transform: scale(0.6);
    opacity: 0.9;
  }
  100% {
    transform: scale(2.2);
    opacity: 0;
  }
}

:deep(.custom-minimal-popup .leaflet-popup-content-wrapper) {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  border-radius: 50px;
  padding: 4px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}
:deep(.custom-minimal-popup .leaflet-popup-content) {
  margin: 0;
  width: auto !important;
}
:deep(.custom-minimal-popup .leaflet-popup-tip-container) {
  display: none;
}

:deep(.leaflet-container) {
  background: #1c211a !important;
}

:deep(.leaflet-overlay-pane svg),
:deep(.minimal-marker svg) {
  will-change: transform;
  transform: translateZ(0);
  shape-rendering: geometricPrecision;
  -webkit-font-smoothing: antialiased;
}

:deep(.street-svg-text) {
  fill: #ffffff;
  font-weight: 800;
  font-size: 10px;
  stroke: #000000;
  stroke-width: 1.5px;
  paint-order: stroke fill;
  font-family: sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  shape-rendering: geometricPrecision;
  will-change: transform;
}

@media (min-width: 768px) {
  :deep(.street-svg-text) {
    font-size: 14px;
    stroke-width: 2px;
  }
}

:deep(.map-zoomed-out .street-svg-text) {
  display: none !important;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  will-change: transform;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(100%);
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.35s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.35s;
  will-change: transform, opacity;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

:deep(.leaflet-top.leaflet-right) {
  margin-top: 80px;
  margin-right: 20px;
}
@media (max-width: 767px) {
  :deep(.leaflet-control-zoom) {
    display: none !important;
  }
}
</style>
