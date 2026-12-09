<template>
  <!-- Contenedor Inmersivo: Fullscreen sobre el Dock en Móvil / Estudio Reels 9:16 en Desktop -->
  <div
    class="fixed inset-x-0 top-0 bottom-[60px] md:top-16 md:bottom-0 z-[1019] bg-black md:bg-slate-950/95 md:backdrop-blur-2xl flex items-center justify-center overflow-hidden select-none"
  >
    <!-- Fondo Ambiental Difuminado en Desktop -->
    <div
      v-if="activeItem && !isVideoMedia(activeItem)"
      class="hidden md:block absolute inset-0 opacity-25 pointer-events-none overflow-hidden"
    >
      <img
        :src="getMediaUrl(activeItem)"
        alt=""
        class="w-full h-full object-cover blur-3xl scale-125 transition-all duration-700"
      />
    </div>

    <!-- PANEL LATERAL IZQUIERDO EN DESKTOP XL: Playlist Rápida de Reels -->
    <aside class="hidden xl:flex flex-col w-72 h-[calc(100dvh-6.5rem)] mr-7 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-4 text-white z-20 shrink-0">
      <div class="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
        <div>
          <span class="text-[10px] font-black uppercase tracking-widest text-amber-400 block">Zapatoca Reels</span>
          <h3 class="text-sm font-extrabold">En Cartelera ({{ filteredItems.length }})</h3>
        </div>
        <button
          @click="viewMode = viewMode === 'reels' ? 'grid' : 'reels'"
          type="button"
          class="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 transition-colors cursor-pointer"
        >
          {{ viewMode === 'reels' ? '⊞ Mosaico' : '📱 Reels' }}
        </button>
      </div>

      <div class="flex-1 overflow-y-auto space-y-2 pr-1 hide-scrollbar">
        <button
          v-for="(item, idx) in filteredItems"
          :key="'side-reel-' + item.id"
          type="button"
          @click="viewMode = 'reels'; scrollToSlide(idx)"
          :class="[
            'w-full p-2 rounded-2xl flex items-center gap-2.5 text-left transition-all cursor-pointer border',
            activeSlideIndex === idx && viewMode === 'reels'
              ? 'bg-amber-400/20 border-amber-400/70 shadow-md'
              : 'bg-white/5 hover:bg-white/10 border-transparent'
          ]"
        >
          <div class="w-11 h-14 rounded-xl overflow-hidden bg-slate-900 shrink-0 relative border border-white/15">
            <video
              v-if="isVideoMedia(item)"
              :src="getMediaUrl(item)"
              muted
              playsinline
              preload="metadata"
              class="w-full h-full object-cover"
            ></video>
            <img v-else :src="getMediaUrl(item)" :alt="item.title" class="w-full h-full object-cover" />
            <span v-if="isVideoMedia(item)" class="absolute bottom-0.5 right-0.5 text-[8px] bg-black/75 text-white px-1 rounded">▶</span>
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1">
              <span class="text-[9px] font-black uppercase px-1.5 py-0.2 rounded" :class="item.type === 'business' ? 'bg-emerald-500/30 text-emerald-200' : 'bg-amber-400/30 text-amber-200'">
                {{ item.type === 'business' ? 'Destacado' : 'Evento' }}
              </span>
            </div>
            <p class="text-xs font-extrabold text-white truncate mt-0.5">{{ item.title }}</p>
            <p class="text-[10px] text-white/60 truncate tabular-metrics">
              ❤️ {{ item.likes_count || 0 }} · 👁️ {{ item.views_count || 0 }}
            </p>
          </div>
        </button>
      </div>
    </aside>

    <!-- MODO OPCIONAL MOSAICO EN DESKTOP -->
    <div
      v-if="viewMode === 'grid'"
      class="hidden md:flex flex-col w-[86vw] max-w-5xl h-[calc(100dvh-6.5rem)] bg-slate-900/90 border border-white/15 rounded-3xl overflow-hidden z-20"
    >
      <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between text-white">
        <div class="flex items-center gap-3">
          <h3 class="text-lg font-extrabold">Explorar Cartelera Completa</h3>
          <button @click="viewMode = 'reels'" type="button" class="bg-amber-400 text-emerald-950 text-xs font-extrabold px-3 py-1.5 rounded-xl cursor-pointer">
            📱 Volver a Modo TikTok / Reels
          </button>
        </div>
        <button @click="close" type="button" class="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500/30 text-white flex items-center justify-center cursor-pointer">✕</button>
      </div>
      <div class="flex-1 overflow-y-auto p-6 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div
          v-for="(ev, idx) in filteredItems"
          :key="'grid-' + ev.id"
          @click="viewMode = 'reels'; scrollToSlide(idx)"
          class="aspect-[9/14] rounded-2xl overflow-hidden relative group cursor-pointer border border-white/15 bg-black"
        >
          <video v-if="isVideoMedia(ev)" :src="getMediaUrl(ev)" muted playsinline preload="metadata" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"></video>
          <img v-else :src="getMediaUrl(ev)" :alt="ev.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent p-3.5 flex flex-col justify-end">
            <span class="self-start text-[9px] font-black uppercase px-2 py-0.5 rounded-full mb-1.5" :class="ev.type === 'business' ? 'bg-emerald-900 text-amber-300' : 'bg-amber-400 text-emerald-950'">
              {{ ev.type === 'business' ? '⭐ Destacado' : '🎉 Evento' }}
            </span>
            <h4 class="text-white font-extrabold text-sm leading-tight line-clamp-2">{{ ev.title }}</h4>
            <div class="text-[11px] text-white/75 mt-1 tabular-metrics">❤️ {{ ev.likes_count || 0 }} · 👁️ {{ ev.views_count || 0 }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- ESCENARIO CENTRAL 9:16 ESTILO TIKTOK / INSTAGRAM REELS              -->
    <!-- =================================================================== -->
    <div
      v-show="viewMode === 'reels'"
      class="relative w-full h-full md:h-[calc(100dvh-5.5rem)] md:w-auto md:aspect-[9/16] md:max-w-[430px] md:rounded-[2rem] overflow-hidden bg-black md:shadow-[0_25px_80px_rgba(0,0,0,0.85)] md:border md:border-white/15 flex flex-col z-20"
    >
      <!-- CABECERA FLOTANTE TRANSPARENTE ESTILO TIKTOK (Para ti | Eventos | Destacados) -->
      <div
        style="padding-top: max(0.75rem, env(safe-area-inset-top, 0.75rem));"
        class="absolute top-0 inset-x-0 z-30 px-3.5 pb-4 bg-gradient-to-b from-black/80 via-black/35 to-transparent pointer-events-none"
      >
        <div class="flex items-center justify-between gap-2 pointer-events-auto">
          <!-- Botón Regresar al Mapa -->
          <button
            @click="close"
            type="button"
            class="w-8 h-8 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-white flex items-center justify-center text-sm hover:bg-black/60 transition-colors cursor-pointer shrink-0"
            title="Volver al mapa"
          >
            ←
          </button>

          <!-- Pestañas Superiores Estilo TikTok -->
          <div class="flex items-center gap-4">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              type="button"
              @click="selectTab(tab.value)"
              :class="[
                'relative py-1 text-xs sm:text-sm font-extrabold tracking-wide transition-all cursor-pointer drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]',
                activeTab === tab.value ? 'text-white scale-105' : 'text-white/60 hover:text-white/90'
              ]"
            >
              <span>{{ tab.label }}</span>
              <span
                v-if="activeTab === tab.value"
                class="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]"
              ></span>
            </button>
          </div>

          <!-- Botón Buscar -->
          <button
            @click="showSearchOverlay = !showSearchOverlay"
            type="button"
            :class="[
              'w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer shrink-0',
              showSearchOverlay || searchQuery
                ? 'bg-amber-400 text-emerald-950 border-amber-300'
                : 'bg-black/35 text-white border-white/15 hover:bg-black/60'
            ]"
            title="Buscar en Agenda"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </button>
        </div>

        <!-- Barra de Búsqueda Flotante Desplegable -->
        <div v-if="showSearchOverlay" class="mt-2.5 pointer-events-auto">
          <div class="bg-black/70 backdrop-blur-xl border border-white/20 rounded-full px-3.5 py-1.5 flex items-center gap-2">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar evento, festival o destacado..."
              class="bg-transparent border-none outline-none text-white placeholder-white/50 text-xs font-semibold flex-1"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              type="button"
              class="text-white/60 hover:text-white text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      <!-- ESTADO CARGANDO -->
      <div v-if="loading" class="flex-1 flex flex-col items-center justify-center gap-3 text-white">
        <div class="w-10 h-10 border-4 border-white/20 border-t-amber-400 rounded-full animate-spin"></div>
        <span class="text-xs font-bold text-white/70 tracking-wider uppercase">Cargando Reels de Zapatoca...</span>
      </div>

      <!-- ESTADO VACÍO -->
      <div v-else-if="filteredItems.length === 0" class="flex-1 flex flex-col items-center justify-center p-8 text-center text-white">
        <div class="w-16 h-16 rounded-3xl bg-white/10 flex items-center justify-center text-3xl mb-3">🎭</div>
        <h3 class="text-base font-extrabold mb-1">No hay publicaciones en este filtro</h3>
        <p class="text-xs text-white/60 mb-4 max-w-xs">Prueba cambiando a "Para ti" o limpiando el buscador para ver toda la agenda.</p>
        <button
          @click="activeTab = 'all'; searchQuery = ''; showSearchOverlay = false"
          type="button"
          class="bg-amber-400 text-emerald-950 font-extrabold text-xs px-4 py-2 rounded-full cursor-pointer"
        >
          Ver todo el feed
        </button>
      </div>

      <!-- ================================================================= -->
      <!-- FEED VERTICAL MAGNÉTICO (SNAP-Y MANDATORY)                        -->
      <!-- ================================================================= -->
      <div
        v-else
        ref="feedContainerRef"
        class="flex-1 w-full h-full overflow-y-auto snap-y snap-mandatory hide-scrollbar scroll-smooth"
      >
        <section
          v-for="(ev, idx) in filteredItems"
          :key="ev.id"
          :data-index="idx"
          :data-poster-id="ev.id"
          :ref="(el) => registerSlideRef(el, idx)"
          @click="handleSlideTap($event, ev, idx)"
          class="relative w-full h-full snap-start snap-always shrink-0 overflow-hidden bg-black flex items-center justify-center cursor-pointer"
        >
          <!-- 1. CAPA MULTIMEDIA: VIDEO NATIVO O IMAGEN CON KEN BURNS -->
          <template v-if="isVideoMedia(ev)">
            <video
              :ref="(el) => registerVideoRef(el, idx)"
              :src="getMediaUrl(ev)"
              loop
              playsinline
              :muted="isMuted"
              preload="metadata"
              class="w-full h-full object-cover"
            ></video>

            <!-- Indicador Central de Pausa en Video -->
            <div
              v-if="pausedSlides[ev.id]"
              class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
            >
              <div class="w-16 h-16 rounded-full bg-black/50 backdrop-blur-md border border-white/25 flex items-center justify-center text-white text-2xl shadow-2xl">
                ▶
              </div>
            </div>
          </template>

          <template v-else>
            <!-- Fondo desenfocado para llenar 9:16 sin bordes negros feos -->
            <img
              :src="getMediaUrl(ev)"
              alt=""
              class="absolute inset-0 w-full h-full object-cover blur-2xl scale-115 opacity-60 pointer-events-none"
            />
            <!-- Imagen Principal con animación suave tipo Historia/Reel -->
            <img
              :src="getMediaUrl(ev)"
              :alt="ev.title"
              :class="[
                'relative z-10 w-full h-full transition-all duration-500',
                containModeSlides[ev.id] ? 'object-contain p-2' : 'object-cover',
                activeSlideIndex === idx && !containModeSlides[ev.id] ? 'reel-ken-burns' : ''
              ]"
            />
          </template>

          <!-- ANIMACIÓN DE CORAZÓN FLOTANTE AL HACER DOBLE TOQUE (TIKTOK HEART BURST) -->
          <transition name="heart-pop">
            <div
              v-if="heartBurst && heartBurst.posterId === ev.id"
              :style="{ left: `${heartBurst.x}px`, top: `${heartBurst.y}px` }"
              class="absolute z-40 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-6xl drop-shadow-[0_8px_24px_rgba(244,63,94,0.75)]"
            >
              ❤️
            </div>
          </transition>

          <!-- 2. RIEL VERTICAL DERECHO DE ACCIONES ESTILO TIKTOK -->
          <div
            @click.stop
            class="absolute right-2.5 bottom-6 z-30 flex flex-col items-center gap-4"
          >
            <!-- Avatar del Comercio / Lugar Vinculado -->
            <button
              @click="openDirections(ev)"
              type="button"
              class="relative group mb-1 cursor-pointer"
              :title="getLinkedPlace(ev) ? `Ir a ${getLinkedPlace(ev).name}` : 'Ubicar en el mapa'"
            >
              <div class="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-amber-400 to-emerald-500 shadow-lg">
                <img
                  :src="getLinkedPlace(ev)?.image_url || '/logo.png'"
                  alt="Avatar"
                  class="w-full h-full rounded-full object-cover bg-emerald-950 border border-black"
                />
              </div>
              <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-amber-400 text-emerald-950 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-black shadow-xs">
                📍
              </span>
            </button>

            <!-- Botón Me Encanta / Me Interesa -->
            <button
              @click="toggleLike(ev)"
              type="button"
              class="flex flex-col items-center gap-0.5 cursor-pointer group"
              title="Me interesa"
            >
              <div
                :class="[
                  'w-11 h-11 rounded-full backdrop-blur-md flex items-center justify-center transition-transform active:scale-125 border',
                  isLiked(ev.id)
                    ? 'bg-rose-500/25 border-rose-400/60 text-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.45)]'
                    : 'bg-black/35 border-white/15 text-white hover:bg-black/55'
                ]"
              >
                <svg class="w-6 h-6" :fill="isLiked(ev.id) ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                </svg>
              </div>
              <span class="text-[11px] font-extrabold text-white drop-shadow tabular-metrics">
                {{ ev.likes_count || 0 }}
              </span>
            </button>

            <!-- Botón Cómo Llegar en el Mapa -->
            <button
              @click="openDirections(ev)"
              type="button"
              class="flex flex-col items-center gap-0.5 cursor-pointer"
              title="Guiarme en el mapa interactivo"
            >
              <div class="w-11 h-11 rounded-full bg-black/35 hover:bg-amber-400 text-white hover:text-emerald-950 backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors shadow-md">
                <span class="text-lg leading-none">🧭</span>
              </div>
              <span class="text-[10px] font-extrabold text-white drop-shadow">Mapa</span>
            </button>

            <!-- Botón Sonido (Video) o Narrador por Voz (Afiche) -->
            <button
              @click="toggleSoundOrNarration(ev, idx)"
              type="button"
              class="flex flex-col items-center gap-0.5 cursor-pointer"
              :title="isVideoMedia(ev) ? 'Activar o silenciar audio' : 'Escuchar narración del evento'"
            >
              <div
                :class="[
                  'w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors shadow-md',
                  (isVideoMedia(ev) && !isMuted) || (!isVideoMedia(ev) && speakingPosterId === ev.id)
                    ? 'bg-amber-400 text-emerald-950 border-amber-300'
                    : 'bg-black/35 text-white border-white/15 hover:bg-black/55'
                ]"
              >
                <span class="text-base leading-none">
                  {{ isVideoMedia(ev) ? (isMuted ? '🔇' : '🔊') : (speakingPosterId === ev.id ? '🔊' : '🎙️') }}
                </span>
              </div>
              <span class="text-[10px] font-extrabold text-white drop-shadow">
                {{ isVideoMedia(ev) ? (isMuted ? 'Audio' : 'Sonando') : (speakingPosterId === ev.id ? 'Parar' : 'Escuchar') }}
              </span>
            </button>

            <!-- Botón Ajustar Afiche Completo (Solo para imágenes con texto) -->
            <button
              v-if="!isVideoMedia(ev)"
              @click="toggleContainMode(ev.id)"
              type="button"
              class="flex flex-col items-center gap-0.5 cursor-pointer"
              title="Ver afiche completo sin recorte"
            >
              <div
                :class="[
                  'w-10 h-10 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors text-xs font-black',
                  containModeSlides[ev.id]
                    ? 'bg-white text-emerald-950 border-white'
                    : 'bg-black/35 text-white border-white/15 hover:bg-black/55'
                ]"
              >
                ⛶
              </div>
              <span class="text-[10px] font-extrabold text-white drop-shadow">Afiche</span>
            </button>

            <!-- Botón Compartir -->
            <button
              @click="shareEvent(ev)"
              type="button"
              class="flex flex-col items-center gap-0.5 cursor-pointer"
              title="Compartir Reel"
            >
              <div class="w-10 h-10 rounded-full bg-black/35 hover:bg-black/60 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors">
                <span class="text-sm leading-none">📤</span>
              </div>
              <span class="text-[10px] font-extrabold text-white drop-shadow">Enviar</span>
            </button>
          </div>

          <!-- 3. SUPERPOSICIÓN INFERIOR IZQUIERDA (INFO DEL EVENTO / CAPTION TIKTOK) -->
          <div
            @click.stop
            class="absolute inset-x-0 bottom-0 z-20 pt-20 pb-5 pl-4 pr-16 bg-gradient-to-t from-black/95 via-black/65 to-transparent text-white pointer-events-none"
          >
            <div class="pointer-events-auto space-y-2">
              <!-- Badges Superiores: Tipo + Fecha + Lugar -->
              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  class="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm"
                  :class="ev.type === 'business' ? 'bg-emerald-500 text-emerald-950' : 'bg-amber-400 text-emerald-950'"
                >
                  {{ ev.type === 'business' ? '⭐ Destacado' : '🎉 Evento Cultural' }}
                </span>

                <span
                  v-if="ev.event_date"
                  class="text-[10px] font-extrabold bg-white/15 backdrop-blur-md border border-white/20 text-amber-300 px-2.5 py-0.5 rounded-full"
                >
                  📅 {{ ev.event_date }}
                </span>

                <button
                  v-if="getLinkedPlace(ev)"
                  @click="openDirections(ev)"
                  type="button"
                  class="text-[10px] font-extrabold bg-emerald-950/85 hover:bg-emerald-900 border border-emerald-400/40 text-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1 cursor-pointer"
                >
                  <span>📍 {{ getLinkedPlace(ev).name }}</span>
                </button>
              </div>

              <!-- Cuenta / Identificador Estilo TikTok -->
              <div class="flex items-center gap-1.5 text-xs font-extrabold text-white/90">
                <span>@{{ getHandleName(ev) }}</span>
                <span class="w-3.5 h-3.5 rounded-full bg-amber-400 text-emerald-950 text-[9px] font-black inline-flex items-center justify-center">✓</span>
                <span class="text-[11px] text-white/50 font-semibold tabular-metrics">· {{ idx + 1 }}/{{ filteredItems.length }}</span>
              </div>

              <!-- Título Principal -->
              <h2 class="text-base sm:text-lg font-black leading-snug text-white drop-shadow">
                {{ ev.title }}
              </h2>

              <!-- Descripción Expandible -->
              <div
                v-if="ev.description"
                @click="toggleExpandDesc(ev.id)"
                :class="[
                  'text-xs text-white/85 leading-relaxed cursor-pointer transition-all',
                  expandedDesc[ev.id]
                    ? 'bg-black/65 backdrop-blur-md p-3 rounded-2xl border border-white/15 max-h-44 overflow-y-auto whitespace-pre-wrap'
                    : 'line-clamp-2'
                ]"
              >
                {{ ev.description }}
              </div>
              <button
                v-if="ev.description && ev.description.length > 90"
                @click="toggleExpandDesc(ev.id)"
                type="button"
                class="text-[11px] font-extrabold text-amber-300 hover:underline cursor-pointer"
              >
                {{ expandedDesc[ev.id] ? 'Mostrar menos ▲' : 'Ver descripción completa ▼' }}
              </button>

              <!-- Botón CTA Directo al Mapa Interactivo -->
              <div class="pt-1 flex items-center gap-2">
                <button
                  @click="openDirections(ev)"
                  type="button"
                  class="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs px-4 py-2 rounded-full shadow-lg transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>🧭 {{ getLinkedPlace(ev) ? `Ir a ${getLinkedPlace(ev).name}` : 'Ubicar en el mapa' }}</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- CONTROLES LATERALES DERECHOS EN DESKTOP (Subir / Bajar Reel con clic) -->
    <div v-if="viewMode === 'reels' && filteredItems.length > 0" class="hidden md:flex flex-col items-center gap-3 ml-5 z-20">
      <button
        @click=" close "
        type="button"
        title="Cerrar Agenda (Esc)"
        class="w-11 h-11 rounded-full bg-white/10 hover:bg-rose-500/30 border border-white/15 text-white flex items-center justify-center text-base transition-colors cursor-pointer mb-4"
      >
        ✕
      </button>

      <button
        @click="scrollToSlide(activeSlideIndex - 1)"
        :disabled="activeSlideIndex <= 0"
        type="button"
        title="Anterior (Flecha Arriba)"
        class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
      >
        ▲
      </button>

      <div class="text-xs font-extrabold text-white/80 tabular-metrics py-1">
        {{ activeSlideIndex + 1 }} / {{ filteredItems.length }}
      </div>

      <button
        @click="scrollToSlide(activeSlideIndex + 1)"
        :disabled="activeSlideIndex >= filteredItems.length - 1"
        type="button"
        title="Siguiente (Flecha Abajo)"
        class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
      >
        ▼
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const allPosters = ref([])
const allPlaces = ref([])
const loading = ref(true)
const activeTab = ref('all')
const searchQuery = ref('')
const showSearchOverlay = ref(false)
const viewMode = ref('reels')

const feedContainerRef = ref(null)
const slideEls = new Map()
const videoEls = new Map()
const activeSlideIndex = ref(0)
const isMuted = ref(true)
const pausedSlides = ref({})
const containModeSlides = ref({})
const expandedDesc = ref({})
const likedIds = ref([])
const viewedIdsInSession = new Set()
const heartBurst = ref(null)
const speakingPosterId = ref(null)

let slideObserver = null
let lastTapTimestamp = 0
let singleTapTimer = null
let heartBurstTimer = null

const tabs = [
  { label: 'Para ti', value: 'all' },
  { label: '🎉 Eventos', value: 'event' },
  { label: '⭐ Destacados', value: 'business' }
]

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return allPosters.value.filter(item => {
    const itemType = item.type || 'event'
    const matchesTab = activeTab.value === 'all' || itemType === activeTab.value
    const linkedPlaceName = getLinkedPlace(item)?.name?.toLowerCase() || ''
    const matchesQuery =
      !q ||
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      (item.event_date && item.event_date.toLowerCase().includes(q)) ||
      linkedPlaceName.includes(q)
    return matchesTab && matchesQuery
  })
})

const activeItem = computed(() => {
  return filteredItems.value[activeSlideIndex.value] || filteredItems.value[0] || null
})

const getMediaUrl = (ev) => {
  return ev?.imageurl || ev?.image_url || '/hero-bg.jpeg'
}

const isVideoMedia = (ev) => {
  if (ev?.media_type === 'video') return true
  const clean = getMediaUrl(ev).split('?')[0].trim().toLowerCase()
  return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov')
}

const getLinkedPlace = (ev) => {
  if (!ev || allPlaces.value.length === 0) return null
  if (ev.linked_place_id) {
    const exact = allPlaces.value.find(p => String(p.place_id) === String(ev.linked_place_id))
    if (exact) return exact
  }
  const titleQuery = (ev.title || '').trim().toLowerCase()
  if (!titleQuery) return null
  return (
    allPlaces.value.find(
      p =>
        (p.name && p.name.toLowerCase().includes(titleQuery)) ||
        (titleQuery.includes((p.name || '').toLowerCase()) && (p.name || '').length > 3)
    ) || null
  )
}

const getHandleName = (ev) => {
  const linked = getLinkedPlace(ev)
  if (linked?.name) {
    return linked.name.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]/g, '')
  }
  return ev?.type === 'business' ? 'ComercioDestacado' : 'ZapatocaCultural'
}

const registerSlideRef = (el, idx) => {
  if (el) {
    slideEls.set(idx, el)
  } else {
    slideEls.delete(idx)
  }
}

const registerVideoRef = (el, idx) => {
  if (el) {
    videoEls.set(idx, el)
  } else {
    videoEls.delete(idx)
  }
}

const trackPosterMetric = async (posterId, metric) => {
  if (!posterId) return
  try {
    const res = await fetch(`/api/posters/${posterId}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metric })
    })
    if (res.ok) {
      const json = await res.json().catch(() => null)
      if (json?.data) {
        const idx = allPosters.value.findIndex(p => p.id === posterId)
        if (idx !== -1) {
          allPosters.value[idx] = { ...allPosters.value[idx], ...json.data }
        }
      }
    }
  } catch {
    // Silencioso en modo offline
  }
}

const syncActiveVideoPlayback = (activeIndex) => {
  stopSpeechNarration()
  videoEls.forEach((videoEl, idx) => {
    if (!videoEl) return
    if (idx === activeIndex) {
      const item = filteredItems.value[idx]
      if (item && !pausedSlides.value[item.id]) {
        videoEl.muted = isMuted.value
        videoEl.play().catch(() => {})
      }
    } else {
      videoEl.pause()
    }
  })

  const current = filteredItems.value[activeIndex]
  if (current && !viewedIdsInSession.has(current.id)) {
    viewedIdsInSession.add(current.id)
    trackPosterMetric(current.id, 'view')
  }
}

const setupIntersectionObserver = () => {
  if (slideObserver) {
    slideObserver.disconnect()
  }
  if (!feedContainerRef.value) return

  slideObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          const idx = Number(entry.target.getAttribute('data-index') || 0)
          activeSlideIndex.value = idx
          syncActiveVideoPlayback(idx)
        }
      })
    },
    {
      root: feedContainerRef.value,
      threshold: [0.65]
    }
  )

  slideEls.forEach((el) => {
    slideObserver.observe(el)
  })
}

const scrollToSlide = (targetIdx) => {
  if (targetIdx < 0 || targetIdx >= filteredItems.value.length) return
  const el = slideEls.get(targetIdx)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    activeSlideIndex.value = targetIdx
  }
}

const selectTab = async (tabValue) => {
  activeTab.value = tabValue
  activeSlideIndex.value = 0
  await nextTick()
  setupIntersectionObserver()
  if (feedContainerRef.value) {
    feedContainerRef.value.scrollTop = 0
  }
  syncActiveVideoPlayback(0)
}

watch(filteredItems, async () => {
  activeSlideIndex.value = 0
  await nextTick()
  setupIntersectionObserver()
  syncActiveVideoPlayback(0)
})

const isLiked = (posterId) => {
  return likedIds.value.includes(Number(posterId))
}

const saveLikedIds = () => {
  try {
    localStorage.setItem('zapatoqueando_liked_reels_v1', JSON.stringify(likedIds.value))
  } catch {
    // Ignorar cuota localStorage
  }
}

const toggleLike = (ev, forceLikeOnly = false) => {
  if (!ev?.id) return
  const id = Number(ev.id)
  const alreadyLiked = isLiked(id)
  if (alreadyLiked) {
    if (forceLikeOnly) return
    likedIds.value = likedIds.value.filter(item => item !== id)
    ev.likes_count = Math.max(0, Number(ev.likes_count || 1) - 1)
    saveLikedIds()
    return
  }
  likedIds.value.push(id)
  ev.likes_count = Number(ev.likes_count || 0) + 1
  saveLikedIds()
  trackPosterMetric(id, 'like')
}

const triggerHeartBurst = (event, ev) => {
  const rect = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX || rect.left + rect.width / 2) - rect.left
  const y = (event.clientY || rect.top + rect.height / 2) - rect.top
  heartBurst.value = { posterId: ev.id, x, y }
  if (heartBurstTimer) clearTimeout(heartBurstTimer)
  heartBurstTimer = setTimeout(() => {
    heartBurst.value = null
  }, 750)
}

const handleSlideTap = (event, ev, idx) => {
  const now = Date.now()
  if (now - lastTapTimestamp < 280) {
    if (singleTapTimer) {
      clearTimeout(singleTapTimer)
      singleTapTimer = null
    }
    triggerHeartBurst(event, ev)
    toggleLike(ev, true)
    lastTapTimestamp = 0
    return
  }
  lastTapTimestamp = now

  if (isVideoMedia(ev)) {
    singleTapTimer = setTimeout(() => {
      const videoEl = videoEls.get(idx)
      if (!videoEl) return
      if (videoEl.paused) {
        pausedSlides.value = { ...pausedSlides.value, [ev.id]: false }
        videoEl.play().catch(() => {})
      } else {
        pausedSlides.value = { ...pausedSlides.value, [ev.id]: true }
        videoEl.pause()
      }
    }, 260)
  }
}

const stopSpeechNarration = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  speakingPosterId.value = null
}

const toggleSoundOrNarration = (ev, idx) => {
  if (isVideoMedia(ev)) {
    isMuted.value = !isMuted.value
    const videoEl = videoEls.get(idx)
    if (videoEl) {
      videoEl.muted = isMuted.value
      if (!isMuted.value && videoEl.paused) {
        pausedSlides.value = { ...pausedSlides.value, [ev.id]: false }
        videoEl.play().catch(() => {})
      }
    }
    return
  }

  if (!('speechSynthesis' in window)) return
  if (speakingPosterId.value === ev.id) {
    stopSpeechNarration()
    return
  }
  stopSpeechNarration()
  const linked = getLinkedPlace(ev)
  const parts = [
    ev.title,
    ev.event_date ? `Fecha y horario: ${ev.event_date}.` : '',
    linked?.name ? `Ubicación: ${linked.name}.` : '',
    ev.description || 'Experiencia destacada en Zapatoca, La Ciudad del Clima de Seda.'
  ].filter(Boolean)

  const utterance = new SpeechSynthesisUtterance(parts.join('. '))
  utterance.lang = 'es-CO'
  utterance.rate = 1.0
  utterance.onend = () => {
    speakingPosterId.value = null
  }
  utterance.onerror = () => {
    speakingPosterId.value = null
  }
  speakingPosterId.value = ev.id
  window.speechSynthesis.speak(utterance)
}

const toggleContainMode = (posterId) => {
  containModeSlides.value = {
    ...containModeSlides.value,
    [posterId]: !containModeSlides.value[posterId]
  }
}

const toggleExpandDesc = (posterId) => {
  expandedDesc.value = {
    ...expandedDesc.value,
    [posterId]: !expandedDesc.value[posterId]
  }
}

const openDirections = (ev) => {
  stopSpeechNarration()
  router.push('/')
  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('poster-locate-on-map', { detail: ev }))
  }, 90)
}

const shareEvent = async (ev) => {
  const datePart = ev.event_date ? ` (${ev.event_date})` : ''
  const shareText = `✨ Mira "${ev.title}"${datePart} en Zapatoca · Zapatoqueando: ${ev.description || ''}`.trim()
  const shareUrl = window.location.origin + '/eventos'
  if (navigator.share) {
    try {
      await navigator.share({ title: ev.title, text: shareText, url: shareUrl })
      return
    } catch {
      // Fallback a WhatsApp
    }
  }
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank', 'noopener')
}

const close = () => {
  stopSpeechNarration()
  router.push('/')
}

const handleKeydown = (e) => {
  if (e.key === 'Escape') {
    close()
  } else if (e.key === 'ArrowDown' && viewMode.value === 'reels') {
    e.preventDefault()
    scrollToSlide(activeSlideIndex.value + 1)
  } else if (e.key === 'ArrowUp' && viewMode.value === 'reels') {
    e.preventDefault()
    scrollToSlide(activeSlideIndex.value - 1)
  }
}

onMounted(async () => {
  try {
    const storedLikes = localStorage.getItem('zapatoqueando_liked_reels_v1')
    likedIds.value = storedLikes ? JSON.parse(storedLikes) : []
  } catch {
    likedIds.value = []
  }

  window.addEventListener('keydown', handleKeydown)

  try {
    const [postersRes, placesRes] = await Promise.all([
      fetch('/api/posters'),
      fetch('/api/places').catch(() => null)
    ])
    if (postersRes.ok) {
      const data = await postersRes.json()
      if (data.message === 'success' && Array.isArray(data.data)) {
        allPosters.value = data.data
      }
    }
    if (placesRes && placesRes.ok) {
      const placesData = await placesRes.json().catch(() => ({}))
      if (Array.isArray(placesData.data)) {
        allPlaces.value = placesData.data
      }
    }
  } catch (err) {
    console.error('Error cargando agenda reels:', err)
  } finally {
    loading.value = false
    await nextTick()
    setupIntersectionObserver()
    syncActiveVideoPlayback(0)
  }
})

onBeforeUnmount(() => {
  stopSpeechNarration()
  window.removeEventListener('keydown', handleKeydown)
  if (slideObserver) {
    slideObserver.disconnect()
    slideObserver = null
  }
  if (singleTapTimer) clearTimeout(singleTapTimer)
  if (heartBurstTimer) clearTimeout(heartBurstTimer)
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

@keyframes kenBurnsSlow {
  0% {
    transform: scale(1);
  }
  100% {
    transform: scale(1.08);
  }
}

.reel-ken-burns {
  animation: kenBurnsSlow 12s ease-out forwards;
}

.heart-pop-enter-active {
  animation: heartBurstAnim 0.72s cubic-bezier(0.17, 0.89, 0.32, 1.49) forwards;
}
.heart-pop-leave-active {
  opacity: 0;
}

@keyframes heartBurstAnim {
  0% {
    transform: translate(-50%, -50%) scale(0.2) rotate(-12deg);
    opacity: 0;
  }
  35% {
    transform: translate(-50%, -50%) scale(1.25) rotate(6deg);
    opacity: 1;
  }
  70% {
    transform: translate(-50%, -65%) scale(1.05) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -95%) scale(1.35);
    opacity: 0;
  }
}
</style>

