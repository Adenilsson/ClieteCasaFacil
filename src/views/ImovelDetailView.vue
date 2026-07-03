<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { bloquearImovel, buscarImovel, desbloquearImovel, despublicarImovel, publicarImovel, removerImovel } from '@/api/imoveis'
import { mensagemDeErro } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import SituacaoBadge from '@/components/SituacaoBadge.vue'
import TempoAnunciado from '@/components/TempoAnunciado.vue'
import type { Imovel } from '@/types/api'

const props = defineProps<{ id: string }>()
const router = useRouter()
const auth = useAuthStore()

const imovel = ref<Imovel | null>(null)
const carregando = ref(true)
const erro = ref('')
const removendo = ref(false)
const moderando = ref(false)
const imagemAtiva = ref(0)

const valorFormatado = computed(() => {
  if (!imovel.value?.valor) return 'Sob consulta'
  return Number(imovel.value.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
})

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    imovel.value = await buscarImovel(props.id)
    imagemAtiva.value = 0
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar este imóvel.')
  } finally {
    carregando.value = false
  }
}

async function excluir() {
  if (!imovel.value) return
  if (!confirm(`Remover o imóvel "${imovel.value.titulo}"? Essa ação não pode ser desfeita.`)) return

  removendo.value = true
  try {
    await removerImovel(imovel.value.id)
    router.push({ name: 'imoveis.lista' })
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível remover o imóvel.')
    removendo.value = false
  }
}

async function publicar() {
  if (!imovel.value) return
  moderando.value = true
  erro.value = ''
  try {
    imovel.value = await publicarImovel(imovel.value.id)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível publicar este imóvel.')
  } finally {
    moderando.value = false
  }
}

async function despublicar() {
  if (!imovel.value) return
  moderando.value = true
  erro.value = ''
  try {
    imovel.value = await despublicarImovel(imovel.value.id)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível despublicar este imóvel.')
  } finally {
    moderando.value = false
  }
}

async function bloquear() {
  if (!imovel.value) return
  const motivo = prompt('Motivo do bloqueio (opcional):') ?? undefined
  moderando.value = true
  erro.value = ''
  try {
    imovel.value = await bloquearImovel(imovel.value.id, motivo || undefined)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível bloquear este imóvel.')
  } finally {
    moderando.value = false
  }
}

async function desbloquear() {
  if (!imovel.value) return
  moderando.value = true
  erro.value = ''
  try {
    imovel.value = await desbloquearImovel(imovel.value.id)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível desbloquear este imóvel.')
  } finally {
    moderando.value = false
  }
}

onMounted(carregar)
</script>

<template>
  <div v-if="carregando" class="pagina-carregando">Carregando...</div>
  <div v-else-if="erro" class="alerta alerta-erro">{{ erro }}</div>
  <div v-else-if="imovel" class="detalhe">
    <RouterLink to="/" class="texto-suave">&larr; Voltar para a listagem</RouterLink>

    <div class="detalhe__cabecalho">
      <div>
        <div class="detalhe__badges">
          <span class="badge">{{ imovel.tipo }}</span>
          <span class="badge">{{ imovel.objetivo === 'venda' ? 'Venda' : 'Aluguel' }}</span>
          <span class="badge">{{ imovel.status }}</span>
          <SituacaoBadge :situacao="imovel.situacao" />
        </div>
        <h1>{{ imovel.titulo }}</h1>
        <p class="texto-suave">
          {{ imovel.endereco.logradouro }}{{ imovel.endereco.numero ? `, ${imovel.endereco.numero}` : '' }} —
          {{ imovel.endereco.bairro }}, {{ imovel.endereco.cidade }}/{{ imovel.endereco.estado }} —
          CEP {{ imovel.endereco.cep }}
        </p>
        <TempoAnunciado :publicado-em="imovel.publicado_em" />
        <p v-if="imovel.bloqueado && imovel.bloqueado_motivo" class="texto-suave">Motivo do bloqueio: {{ imovel.bloqueado_motivo }}</p>
      </div>
      <div v-if="auth.podeGerenciarImoveis" class="detalhe__acoes">
        <RouterLink class="btn btn-secundario btn-sm" :to="`/imoveis/${imovel.id}/editar`">Editar</RouterLink>
        <button class="btn btn-perigo btn-sm" :disabled="removendo" @click="excluir">
          {{ removendo ? 'Removendo...' : 'Remover' }}
        </button>
      </div>
    </div>

    <div v-if="auth.isAdmin" class="card detalhe__moderacao">
      <h2>Moderação (admin)</h2>
      <p class="texto-suave">
        Controla se este anúncio aparece pra cliente. Situação atual: <strong>{{ imovel.situacao }}</strong>.
      </p>
      <div class="detalhe__acoes">
        <button v-if="!imovel.publicado" class="btn btn-primario btn-sm" :disabled="moderando" @click="publicar">
          Publicar (liberar pro cliente)
        </button>
        <button v-else class="btn btn-secundario btn-sm" :disabled="moderando" @click="despublicar">
          Despublicar
        </button>
        <button v-if="!imovel.bloqueado" class="btn btn-perigo btn-sm" :disabled="moderando" @click="bloquear">
          Bloquear
        </button>
        <button v-else class="btn btn-secundario btn-sm" :disabled="moderando" @click="desbloquear">
          Desbloquear
        </button>
      </div>
    </div>

    <div v-if="imovel.imagens.length" class="galeria">
      <img :src="imovel.imagens[imagemAtiva].url" :alt="imovel.titulo" class="galeria__principal" />
      <div v-if="imovel.imagens.length > 1" class="galeria__miniaturas">
        <button
          v-for="(img, indice) in imovel.imagens"
          :key="img.id"
          type="button"
          class="galeria__miniatura"
          :class="{ 'galeria__miniatura--ativa': indice === imagemAtiva }"
          @click="imagemAtiva = indice"
        >
          <img :src="img.url" :alt="img.nome_original ?? ''" />
        </button>
      </div>
    </div>

    <div class="detalhe__grade">
      <div class="card">
        <h2>Detalhes</h2>
        <dl class="lista-definicao">
          <dt>Valor</dt>
          <dd>{{ valorFormatado }}</dd>
          <dt>Cômodos</dt>
          <dd>{{ imovel.numero_comodos }}</dd>
          <dt>Descrição</dt>
          <dd>{{ imovel.descricao || 'Sem descrição.' }}</dd>
        </dl>
      </div>

      <div v-if="imovel.proprietario" class="card">
        <h2>Proprietário</h2>
        <dl class="lista-definicao">
          <dt>Nome</dt>
          <dd>{{ imovel.proprietario.nome }}</dd>
          <dt>Telefone</dt>
          <dd>{{ imovel.proprietario.telefone }}</dd>
          <dt v-if="imovel.proprietario.email">E-mail</dt>
          <dd v-if="imovel.proprietario.email">{{ imovel.proprietario.email }}</dd>
        </dl>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detalhe {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 2rem;
}

.detalhe__cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}

.detalhe__badges {
  display: flex;
  gap: 0.35rem;
  margin-bottom: 0.4rem;
}

.detalhe__acoes {
  display: flex;
  gap: 0.5rem;
}

.galeria__principal {
  width: 100%;
  max-height: 420px;
  object-fit: cover;
  border-radius: var(--raio);
  border: 1px solid var(--cor-borda);
}

.galeria__miniaturas {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.6rem;
  overflow-x: auto;
}

.galeria__miniatura {
  padding: 0;
  border: 2px solid transparent;
  border-radius: 6px;
  overflow: hidden;
  width: 72px;
  height: 56px;
  flex-shrink: 0;
  cursor: pointer;
  background: none;
}

.galeria__miniatura--ativa {
  border-color: var(--cor-primaria);
}

.galeria__miniatura img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.detalhe__grade {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}

.lista-definicao {
  margin: 0;
}

.lista-definicao dt {
  font-size: 0.8rem;
  color: var(--cor-texto-suave);
  margin-top: 0.6rem;
}

.lista-definicao dt:first-child {
  margin-top: 0;
}

.lista-definicao dd {
  margin: 0.1rem 0 0;
}
</style>
