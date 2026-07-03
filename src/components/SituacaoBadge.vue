<script setup lang="ts">
import { computed } from 'vue'
import type { SituacaoPublicacao } from '@/types/api'

const props = defineProps<{ situacao: SituacaoPublicacao }>()

const rotulo = computed(() => {
  return { pendente: 'Pendente de aprovação', publicado: 'Publicado', bloqueado: 'Bloqueado' }[props.situacao]
})
</script>

<template>
  <span class="badge" :class="`badge--${situacao}`">{{ rotulo }}</span>
</template>

<style scoped>
.badge--pendente {
  background: var(--cor-aviso-fundo);
  color: var(--cor-aviso-texto);
}

.badge--publicado {
  background: #e5efec;
  color: var(--cor-primaria-escura);
}

.badge--bloqueado {
  background: var(--cor-erro-fundo);
  color: var(--cor-erro);
}
</style>
