import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'

window.__zapatoqueandoInstallPrompt = null

window.addEventListener('beforeinstallprompt', (e: Event) => {
  e.preventDefault()
  window.__zapatoqueandoInstallPrompt = e as BeforeInstallPromptEvent
  window.dispatchEvent(new CustomEvent('pwa-install-available'))
})

window.addEventListener('appinstalled', () => {
  window.__zapatoqueandoInstallPrompt = null
  window.dispatchEvent(new CustomEvent('pwa-installed'))
})

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

const app = createApp(App)

app.use(router)

app.mount('#app')
