<script setup lang="ts">
import { computed } from 'vue'
import SituacaoBadge from '@/components/SituacaoBadge.vue'
import TempoAnunciado from '@/components/TempoAnunciado.vue'
import type { Imovel } from '@/types/api'

const props = defineProps<{ imovel: Imovel }>()

const capa = computed(() => props.imovel.imagens?.find((i) => i.capa) ?? props.imovel.imagens?.[0] ?? null)

const valorFormatado = computed(() => {
  if (!props.imovel.valor) return 'Sob consulta'
  const numero = Number(props.imovel.valor)
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
})

const objetivoLabel = computed(() => (props.imovel.objetivo === 'venda' ? 'Venda' : 'Aluguel'))
</script>

<template>
  <RouterLink :to="`/imoveis/${imovel.id}`" class="imovel-card">
    <div class="imovel-card__imagem">
      <img v-if="capa" :src="capa.url" :alt="imovel.titulo" />
      <div v-else class="imovel-card__sem-imagem">Sem foto</div>
    </div>
    <div class="imovel-card__corpo">
      <div class="imovel-card__badges">
        <span class="badge">{{ imovel.tipo }}</span>
        <span class="badge">{{ objetivoLabel }}</span>
        <span class="badge">{{ imovel.status }}</span>
        <SituacaoBadge v-if="imovel.situacao !== 'publicado'" :situacao="imovel.situacao" />
      </div>
      <h3 class="imovel-card__titulo">{{ imovel.titulo }}</h3>
      <p class="texto-suave imovel-card__endereco">{{ imovel.endereco.bairro }}, {{ imovel.endereco.cidade }}/{{ imovel.endereco.estado }}</p>
      <p class="texto-suave imovel-card__comodos">{{ imovel.numero_comodos }} cômodos</p>
      <p class="imovel-card__valor">{{ valorFormatado }}</p>
      <TempoAnunciado :publicado-em="imovel.publicado_em" />
    </div>
  </RouterLink>
</template>

<style scoped>
.imovel-card {
  display: flex;
  flex-direction: column;
  background: var(--cor-superficie);
  border: 1px solid var(--cor-borda);
  border-radius: var(--raio);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  box-shadow: var(--sombra);
}

.imovel-card__imagem {
  aspect-ratio: 16 / 10;
  background: #eef1ef;
}

.imovel-card__imagem img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.imovel-card__sem-imagem {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--cor-texto-suave);
  font-size: 0.85rem;
}

.imovel-card__corpo {
  padding: 0.9rem 1rem 1.1rem;
}

.imovel-card__badges {
  display: flex;
  gap: 0.35rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}

.imovel-card__titulo {
  margin: 0 0 0.25rem;
  font-size: 1.05rem;
}

.imovel-card__endereco,
.imovel-card__comodos {
  margin: 0 0 0.2rem;
  font-size: 0.85rem;
}

.imovel-card__valor {
  margin: 0.5rem 0 0;
  font-weight: 700;
  color: var(--cor-primaria-escura);
}
</style>
