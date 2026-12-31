<script setup lang="ts">
// The controls strip of a random overlay: draw, then take the pick out or put them all back. Extra buttons go in
// the slot.
import { VxButton } from '@vex/ui'
import OverlayControls from './OverlayControls.vue'

defineProps<{ label: string; disabled: boolean; busy: boolean; removed: number; canRemove: boolean; picked?: string }>()
defineEmits<{ draw: []; remove: []; reset: [] }>()
</script>

<template>
  <OverlayControls>
    <VxButton size="sm" variant="primary" :disabled="disabled" @click="$emit('draw')">{{ label }}</VxButton>
    <VxButton v-if="canRemove" size="sm" @click="$emit('remove')">Remove “{{ picked }}”</VxButton>
    <VxButton v-if="removed" size="sm" :disabled="busy" @click="$emit('reset')">Reset ({{ removed }} out)</VxButton>
    <slot />
  </OverlayControls>
</template>
