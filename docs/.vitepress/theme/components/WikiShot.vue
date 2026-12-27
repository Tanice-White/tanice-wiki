<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'

defineProps<{ name: string; caption: string }>()
const viewer = ref<HTMLDialogElement>()
</script>

<template>
  <figure class="shot">
    <button type="button" :aria-label="'放大查看 ' + caption" @click="viewer?.showModal()">
      <img :src="withBase('/shots/' + name + '.png')" :alt="caption" loading="lazy">
    </button>
    <figcaption>{{ caption }}</figcaption>
    <dialog ref="viewer" :aria-label="caption" @click="viewer?.close()">
      <button type="button" aria-label="关闭大图">
        <img :src="withBase('/shots/' + name + '.png')" :alt="caption" loading="lazy">
        <span aria-hidden="true">×</span>
      </button>
    </dialog>
  </figure>
</template>

<style scoped>
.shot { margin: 22px 0; }
.shot button { display: block; width: 100%; cursor: zoom-in; }
.shot img { width: 100%; border-radius: 9px; }
figcaption { margin-top: 8px; font-size: 13px; line-height: 1.6; color: var(--vp-c-text-2); }
dialog { margin: auto; padding: 0; border: 0; background: transparent; max-width: 96vw; max-height: 96dvh; }
dialog::backdrop { background: rgb(4 6 12 / 90%); }
dialog button { cursor: zoom-out; }
dialog img { max-height: 94dvh; object-fit: contain; }
dialog span { position: absolute; top: 8px; right: 8px; background: #10121ccc; color: white; width: 32px; line-height: 32px; font-size: 24px; border-radius: 50%; }
</style>
