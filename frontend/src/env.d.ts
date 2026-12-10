/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

declare module 'leaflet-textpath'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

interface Window {
  __zapatoqueandoInstallPrompt: BeforeInstallPromptEvent | null
  openPlaceSidebar?: (placeId: string | number) => void
  L?: typeof import('leaflet')
}

interface Navigator {
  standalone?: boolean
}
