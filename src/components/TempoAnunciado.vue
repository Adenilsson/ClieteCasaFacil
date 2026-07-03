<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{ publicadoEm: string | null }>()

// Atualiza a cada minuto para o contador ficar "vivo" na tela, sem precisar
// recarregar a página.
const agora = ref(Date.now())
let intervalo: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  intervalo = setInterval(() => {
    agora.value = Date.now()
  }, 60_000)
})

onUnmounted(() => {
  if (intervalo) clearInterval(intervalo)
})

const texto = computed(() => {
  if (!props.publicadoEm) return null

  const inicio = new Date(props.publicadoEm).getTime()
  const diffMs = Math.max(0, agora.value - inicio)

  const minutos = Math.floor(diffMs / 60_000)
  const horas = Math.floor(minutos / 60)
  const dias = Math.floor(horas / 24)

  if (dias >= 1) return `há ${dias} dia${dias > 1 ? 's' : ''}`
  if (horas >= 1) return `há ${horas} hora${horas > 1 ? 's' : ''}`
  if (minutos >= 1) return `há ${minutos} minuto${minutos > 1 ? 's' : ''}`
  return 'agora mesmo'
})
</script>

<template>
  <span v-if="texto" class="tempo-anunciado" :title="publicadoEm ?? undefined"> Anunciado {{ texto }} </span>
</template>

<style scoped>
.tempo-anunciado {
  font-size: 0.8rem;
  color: var(--cor-texto-suave);
}
</style>
