import './assets/main.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { ensureAuth } from './bootstrap/authBootstrap'

// Не блокируем монтирование UI ожиданием сети:
// запускаем ensureAuth в фоне, а приложение рендерим сразу.
ensureAuth()
createApp(App).use(router).mount('#app')
