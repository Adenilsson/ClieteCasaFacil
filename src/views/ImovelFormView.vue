<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { atualizarImovel, buscarImovel, criarImovel } from '@/api/imoveis'
import { listarProprietarios } from '@/api/proprietarios'
import { mensagemDeErro } from '@/api/http'
import ImageUploader from '@/components/ImageUploader.vue'
import SituacaoBadge from '@/components/SituacaoBadge.vue'
import type { DadosImovel } from '@/api/imoveis'
import type { ErroValidacao, Imovel, Proprietario } from '@/types/api'

const props = defineProps<{ id?: string }>()
const router = useRouter()

const modoEdicao = computed(() => !!props.id)

const form = reactive<DadosImovel>({
  titulo: '',
  descricao: '',
  tipo: 'residencial',
  objetivo: 'venda',
  status: 'disponivel',
  valor: '',
  numero_comodos: 0,
  endereco_logradouro: '',
  endereco_numero: '',
  endereco_complemento: '',
  endereco_bairro: '',
  endereco_cidade: '',
  endereco_estado: '',
  endereco_cep: '',
  max_imagens: null,
  proprietario_id: 0,
})

const proprietarios = ref<Proprietario[]>([])
const imovelAtual = ref<Imovel | null>(null)
const lockVersion = ref<number | null>(null)
const conflitoVersaoAtual = ref<number | null>(null)

const carregando = ref(true)
const salvando = ref(false)
const erro = ref('')
const sucesso = ref('')

async function carregarProprietarios() {
  const resposta = await listarProprietarios({ por_pagina: 100 })
  proprietarios.value = resposta.data
}

function preencherFormulario(imovel: Imovel) {
  form.titulo = imovel.titulo
  form.descricao = imovel.descricao ?? ''
  form.tipo = imovel.tipo
  form.objetivo = imovel.objetivo
  form.status = imovel.status
  form.valor = imovel.valor ?? ''
  form.numero_comodos = imovel.numero_comodos
  form.endereco_logradouro = imovel.endereco.logradouro
  form.endereco_numero = imovel.endereco.numero ?? ''
  form.endereco_complemento = imovel.endereco.complemento ?? ''
  form.endereco_bairro = imovel.endereco.bairro
  form.endereco_cidade = imovel.endereco.cidade
  form.endereco_estado = imovel.endereco.estado
  form.endereco_cep = imovel.endereco.cep
  form.max_imagens = imovel.max_imagens ?? null
  form.proprietario_id = imovel.proprietario?.id ?? 0
  lockVersion.value = imovel.lock_version
}

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    await carregarProprietarios()
    if (modoEdicao.value && props.id) {
      const imovel = await buscarImovel(props.id)
      imovelAtual.value = imovel
      preencherFormulario(imovel)
    }
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar os dados.')
  } finally {
    carregando.value = false
  }
}

/**
 * Campos numéricos opcionais deixados em branco chegam como string vazia
 * (o modificador .number do v-model só converte quando consegue fazer
 * parseFloat) — a API espera null ou um número, então normalizamos aqui.
 */
function payloadNormalizado(): DadosImovel {
  return {
    ...form,
    descricao: form.descricao === '' ? null : form.descricao,
    valor: form.valor === '' ? null : form.valor,
    max_imagens: (form.max_imagens as unknown) === '' ? null : form.max_imagens,
  }
}

async function salvar() {
  erro.value = ''
  sucesso.value = ''
  conflitoVersaoAtual.value = null
  salvando.value = true

  const payload = payloadNormalizado()

  try {
    if (modoEdicao.value && props.id && lockVersion.value !== null) {
      const atualizado = await atualizarImovel(props.id, payload, lockVersion.value)
      imovelAtual.value = atualizado
      lockVersion.value = atualizado.lock_version
      sucesso.value = 'Imóvel atualizado com sucesso.'
    } else {
      const criado = await criarImovel(payload)
      router.push({ name: 'imoveis.editar', params: { id: criado.id } })
    }
  } catch (e) {
    if (axios.isAxiosError(e) && e.response?.status === 409) {
      const dados = e.response.data as ErroValidacao
      conflitoVersaoAtual.value = dados.lock_version_atual ?? null
    } else {
      erro.value = mensagemDeErro(e)
    }
  } finally {
    salvando.value = false
  }
}

function usarVersaoMaisRecenteEtentarNovamente() {
  if (conflitoVersaoAtual.value !== null) {
    lockVersion.value = conflitoVersaoAtual.value
    conflitoVersaoAtual.value = null
    salvar()
  }
}

function aoAtualizarImagens(imagens: Imovel['imagens']) {
  if (imovelAtual.value) {
    imovelAtual.value = { ...imovelAtual.value, imagens }
  }
}

onMounted(carregar)
</script>

<template>
  <div v-if="carregando" class="pagina-carregando">Carregando...</div>
  <div v-else class="form-imovel">
    <div class="form-imovel__titulo">
      <h1>{{ modoEdicao ? 'Editar imóvel' : 'Novo imóvel' }}</h1>
      <SituacaoBadge v-if="imovelAtual" :situacao="imovelAtual.situacao" />
    </div>
    <p v-if="modoEdicao && imovelAtual && !imovelAtual.publicado" class="texto-suave">
      Este anúncio ainda não foi publicado — só um admin pode liberar pra aparecer pro cliente.
    </p>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>
    <div v-if="sucesso" class="alerta alerta-sucesso">{{ sucesso }}</div>

    <div v-if="conflitoVersaoAtual !== null" class="alerta alerta-aviso">
      Este imóvel foi alterado por outra pessoa desde que você abriu esta tela (controle de concorrência).
      Seus dados no formulário foram mantidos.
      <button class="btn btn-primario btn-sm" style="margin-top: 0.5rem" @click="usarVersaoMaisRecenteEtentarNovamente">
        Usar versão mais recente e salvar novamente
      </button>
    </div>

    <form class="card" @submit.prevent="salvar">
      <div class="form-grid">
        <div class="form-grid--full">
          <label>Título</label>
          <input v-model="form.titulo" type="text" required maxlength="200" />
        </div>

        <div class="form-grid--full">
          <label>Descrição</label>
          <textarea v-model="form.descricao" rows="3"></textarea>
        </div>

        <div>
          <label>Tipo</label>
          <select v-model="form.tipo" required>
            <option value="residencial">Residencial</option>
            <option value="comercial">Comercial</option>
            <option value="rural">Rural</option>
          </select>
        </div>

        <div>
          <label>Objetivo</label>
          <select v-model="form.objetivo" required>
            <option value="venda">Venda</option>
            <option value="aluguel">Aluguel</option>
          </select>
        </div>

        <div>
          <label>Status</label>
          <select v-model="form.status">
            <option value="disponivel">Disponível</option>
            <option value="reservado">Reservado</option>
            <option value="vendido">Vendido</option>
            <option value="alugado">Alugado</option>
            <option value="inativo">Inativo</option>
          </select>
        </div>

        <div>
          <label>Valor (R$)</label>
          <input v-model="form.valor" type="number" min="0" step="0.01" />
        </div>

        <div>
          <label>Número de cômodos</label>
          <input v-model.number="form.numero_comodos" type="number" min="0" required />
        </div>

        <div>
          <label>Proprietário</label>
          <select v-model.number="form.proprietario_id" required>
            <option :value="0" disabled>Selecione...</option>
            <option v-for="p in proprietarios" :key="p.id" :value="p.id">{{ p.nome }}</option>
          </select>
        </div>

        <div>
          <label>Limite de imagens (opcional)</label>
          <input v-model.number="form.max_imagens" type="number" min="1" placeholder="Usa o limite global" />
        </div>

        <div class="form-grid--full">
          <label>Logradouro</label>
          <input v-model="form.endereco_logradouro" type="text" required maxlength="200" />
        </div>

        <div>
          <label>Número</label>
          <input v-model="form.endereco_numero" type="text" maxlength="20" />
        </div>

        <div>
          <label>Complemento</label>
          <input v-model="form.endereco_complemento" type="text" maxlength="100" />
        </div>

        <div>
          <label>Bairro</label>
          <input v-model="form.endereco_bairro" type="text" required maxlength="100" />
        </div>

        <div>
          <label>Cidade</label>
          <input v-model="form.endereco_cidade" type="text" required maxlength="100" />
        </div>

        <div>
          <label>Estado (UF)</label>
          <input v-model="form.endereco_estado" type="text" required maxlength="2" style="text-transform: uppercase" />
        </div>

        <div>
          <label>CEP</label>
          <input v-model="form.endereco_cep" type="text" required maxlength="9" />
        </div>
      </div>

      <div class="form-imovel__acoes">
        <button type="submit" class="btn btn-primario" :disabled="salvando">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
        <RouterLink class="btn btn-secundario" :to="modoEdicao ? `/imoveis/${props.id}` : '/'">Cancelar</RouterLink>
      </div>
    </form>

    <div v-if="modoEdicao && imovelAtual" class="card form-imovel__imagens">
      <h2>Imagens</h2>
      <ImageUploader
        :imovel-id="imovelAtual.id"
        :imagens="imovelAtual.imagens"
        :limite="imovelAtual.limite_imagens"
        @atualizado="aoAtualizarImagens"
      />
    </div>
    <div v-else class="texto-suave">Salve o imóvel primeiro para poder adicionar imagens.</div>
  </div>
</template>

<style scoped>
.form-imovel {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 2rem;
}

.form-imovel__acoes {
  display: flex;
  gap: 0.6rem;
  margin-top: 1.25rem;
}

.form-imovel__titulo {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.form-imovel__titulo h1 {
  margin: 0;
}
</style>
