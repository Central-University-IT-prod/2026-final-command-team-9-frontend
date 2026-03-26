<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BottomNav from '@/components/BottomNav.vue'
import TutorialModal from '@/components/TutorialModal.vue'
import TutorialHint from '@/components/TutorialHint.vue'
import { useTutorialManager } from '@/tutorial/TutorialManager.js'

const route = useRoute()
const tutorial = useTutorialManager()

const activeTab = computed(() => {
  if (route.name === 'deck') return 'deck'
  if (route.name === 'tasks') return 'tasks'
  if (route.name === 'store') return 'store'
  if (route.name === 'leaderboard') return 'leaderboard'
  return 'battle'
})

// Модалка только по первому запуску: нет ключа tt_tutorial_status в localStorage
const showTutorialModal = computed(() => {
  const show = tutorial.showFirstRunModal
  return Boolean(show?.value ?? show)
})

// Разворачиваем ref/computed из менеджера, чтобы в дочерний компонент уходил объект { title, text }
const tutorialHint = computed(() => {
  const raw = tutorial.currentHintValue
  const v = raw && typeof raw === 'object' && 'value' in raw ? raw.value : raw
  return v && typeof v === 'object' && (v.title != null || v.text != null) ? v : null
})
</script>

<template>
  <div class="min-h-screen">
    <RouterView />
  </div>
  <div v-if="route.name !== 'game'" class="fixed inset-x-0 bottom-0 flex justify-center px-3 py-2 z-50">
    <div class="w-full max-w-lg">
      <BottomNav :active="activeTab" />
    </div>
  </div>

  <TutorialModal
    v-if="showTutorialModal"
    @accept="tutorial.acceptTutorial"
    @decline="tutorial.declineTutorial"
  />
  <TutorialHint
    v-if="tutorialHint"
    :hint="tutorialHint"
    @close="tutorial.closeHint"
  />
</template>

