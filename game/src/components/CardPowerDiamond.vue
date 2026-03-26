<template>
  <div class="absolute top-1 left-1 pointer-events-none select-none" :class="wrapper">
    <div class="grid grid-cols-3 grid-rows-3 place-items-center leading-none">

      <!-- top -->
      <span class="col-start-2 row-start-1 stat">{{ top }}</span>

      <!-- left -->
      <span class="col-start-1 row-start-2 stat">{{ left }}</span>

      <!-- right -->
      <span class="col-start-3 row-start-2 stat">{{ right }}</span>

      <!-- bottom -->
      <span class="col-start-2 row-start-3 stat">{{ bottom }}</span>

    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  top: [Number, String],
  right: [Number, String],
  bottom: [Number, String],
  left: [Number, String],
  size: {
    type: String,
    default: 'md'
  }
})

const wrapper = computed(() => {
  if (props.size === 'lg') return 'text-[26px]'
  if (props.size === 'sm') return 'text-[18px]'
  return 'text-[22px]'
})
</script>

<style scoped>
.stat{
  font-weight: 900;
  color: white;

  text-shadow:
      -3px -3px 0 #000,
      3px -3px 0 #000,
      -3px  3px 0 #000,
      3px  3px 0 #000,
      0px  0px 6px #000;
}
</style>