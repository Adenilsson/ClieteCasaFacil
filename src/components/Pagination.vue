<script setup lang="ts">
import type { PaginatedMeta } from '@/types/api'

const props = defineProps<{ meta: PaginatedMeta }>()
const emit = defineEmits<{ mudarPagina: [pagina: number] }>()

function irPara(pagina: number) {
  if (pagina < 1 || pagina > props.meta.last_page || pagina === props.meta.current_page) return
  emit('mudarPagina', pagina)
}
</script>

<template>
  <div v-if="meta.last_page > 1" class="paginacao">
    <button class="btn btn-secundario btn-sm" :disabled="meta.current_page === 1" @click="irPara(meta.current_page - 1)">
      Anterior
    </button>
    <span class="texto-suave">Página {{ meta.current_page }} de {{ meta.last_page }} ({{ meta.total }} no total)</span>
    <button
      class="btn btn-secundario btn-sm"
      :disabled="meta.current_page === meta.last_page"
      @click="irPara(meta.current_page + 1)"
    >
      Próxima
    </button>
  </div>
</template>

<style scoped>
.paginacao {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin: 1.5rem 0;
  font-size: 0.85rem;
}
</style>
