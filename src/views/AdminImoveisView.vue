<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { bloquearImovel, desbloquearImovel, despublicarImovel, listarImoveis, publicarImovel } from '@/api/imoveis'
import { mensagemDeErro } from '@/api/http'
import Pagination from '@/components/Pagination.vue'
import SituacaoBadge from '@/components/SituacaoBadge.vue'
import TempoAnunciado from '@/components/TempoAnunciado.vue'
import type { Imovel, PaginatedMeta, SituacaoPublicacao } from '@/types/api'

const imoveis = ref<Imovel[]>([])
const meta = ref<PaginatedMeta | null>(null)
const situacao = ref<SituacaoPublicacao | ''>('')
const pagina = ref(1)
const carregando = ref(true)
const erro = ref('')
const processandoId = ref<number | null>(null)

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await listarImoveis({ situacao: situacao.value || undefined, page: pagina.value, por_pagina: 20 })
    imoveis.value = resposta.data
    meta.value = resposta.meta
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar os imóveis.')
  } finally {
    carregando.value = false
  }
}

function filtrar(novaSituacao: SituacaoPublicacao | '') {
  situacao.value = novaSituacao
  pagina.value = 1
  carregar()
}

function mudarPagina(p: number) {
  pagina.value = p
  carregar()
}

async function publicar(imovel: Imovel) {
  processandoId.value = imovel.id
  erro.value = ''
  try {
    const atualizado = await publicarImovel(imovel.id)
    Object.assign(imovel, atualizado)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível publicar.')
  } finally {
    processandoId.value = null
  }
}

async function despublicar(imovel: Imovel) {
  processandoId.value = imovel.id
  erro.value = ''
  try {
    const atualizado = await despublicarImovel(imovel.id)
    Object.assign(imovel, atualizado)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível despublicar.')
  } finally {
    processandoId.value = null
  }
}

async function bloquear(imovel: Imovel) {
  const motivo = prompt('Motivo do bloqueio (opcional):') ?? undefined
  processandoId.value = imovel.id
  erro.value = ''
  try {
    const atualizado = await bloquearImovel(imovel.id, motivo || undefined)
    Object.assign(imovel, atualizado)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível bloquear.')
  } finally {
    processandoId.value = null
  }
}

async function desbloquear(imovel: Imovel) {
  processandoId.value = imovel.id
  erro.value = ''
  try {
    const atualizado = await desbloquearImovel(imovel.id)
    Object.assign(imovel, atualizado)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível desbloquear.')
  } finally {
    processandoId.value = null
  }
}

onMounted(carregar)
</script>

<template>
  <div>
    <h1>Moderação de anúncios</h1>
    <p class="texto-suave">Dê permissão para um anúncio aparecer pro cliente, ou bloqueie um que já está no ar.</p>

    <div class="abas">
      <button class="btn btn-sm" :class="situacao === '' ? 'btn-primario' : 'btn-secundario'" @click="filtrar('')">Todos</button>
      <button class="btn btn-sm" :class="situacao === 'pendente' ? 'btn-primario' : 'btn-secundario'" @click="filtrar('pendente')">
        Pendentes
      </button>
      <button class="btn btn-sm" :class="situacao === 'publicado' ? 'btn-primario' : 'btn-secundario'" @click="filtrar('publicado')">
        Publicados
      </button>
      <button class="btn btn-sm" :class="situacao === 'bloqueado' ? 'btn-primario' : 'btn-secundario'" @click="filtrar('bloqueado')">
        Bloqueados
      </button>
    </div>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

    <div v-if="carregando" class="pagina-carregando">Carregando...</div>
    <div v-else-if="imoveis.length === 0" class="pagina-vazia">Nenhum imóvel encontrado nessa situação.</div>
    <div v-else class="lista-moderacao">
      <div v-for="imovel in imoveis" :key="imovel.id" class="card linha-moderacao">
        <div class="linha-moderacao__info">
          <div class="linha-moderacao__topo">
            <SituacaoBadge :situacao="imovel.situacao" />
            <RouterLink :to="`/imoveis/${imovel.id}`">{{ imovel.titulo }}</RouterLink>
          </div>
          <p class="texto-suave" style="margin: 0.2rem 0">
            {{ imovel.endereco.cidade }}/{{ imovel.endereco.estado }} — cadastrado por
            {{ imovel.cadastrado_por?.name ?? '—' }}
          </p>
          <TempoAnunciado :publicado-em="imovel.publicado_em" />
          <p v-if="imovel.bloqueado_motivo" class="texto-suave" style="margin: 0.2rem 0">
            Motivo: {{ imovel.bloqueado_motivo }}
          </p>
        </div>
        <div class="linha-moderacao__acoes">
          <button
            v-if="!imovel.publicado"
            class="btn btn-primario btn-sm"
            :disabled="processandoId === imovel.id"
            @click="publicar(imovel)"
          >
            Publicar
          </button>
          <button v-else class="btn btn-secundario btn-sm" :disabled="processandoId === imovel.id" @click="despublicar(imovel)">
            Despublicar
          </button>
          <button
            v-if="!imovel.bloqueado"
            class="btn btn-perigo btn-sm"
            :disabled="processandoId === imovel.id"
            @click="bloquear(imovel)"
          >
            Bloquear
          </button>
          <button v-else class="btn btn-secundario btn-sm" :disabled="processandoId === imovel.id" @click="desbloquear(imovel)">
            Desbloquear
          </button>
        </div>
      </div>
    </div>

    <Pagination v-if="meta" :meta="meta" @mudar-pagina="mudarPagina" />
  </div>
</template>

<style scoped>
.abas {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0 1.25rem;
  flex-wrap: wrap;
}

.lista-moderacao {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.linha-moderacao {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}

.linha-moderacao__topo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

.linha-moderacao__acoes {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}
</style>
