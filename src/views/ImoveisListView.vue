<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { listarImoveis } from '@/api/imoveis'
import { mensagemDeErro } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import ImovelCard from '@/components/ImovelCard.vue'
import Pagination from '@/components/Pagination.vue'
import type { Imovel, ImoveisFiltros, PaginatedMeta } from '@/types/api'

const auth = useAuthStore()

const imoveis = ref<Imovel[]>([])
const meta = ref<PaginatedMeta | null>(null)
const carregando = ref(false)
const erro = ref('')

const filtros = reactive<ImoveisFiltros>({
  tipo: undefined,
  objetivo: undefined,
  cidade: '',
  comodos_min: undefined,
  valor_min: undefined,
  valor_max: undefined,
  page: 1,
})

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const filtrosLimpos = Object.fromEntries(
      Object.entries(filtros).filter(([, valor]) => valor !== '' && valor !== undefined && valor !== null),
    )
    const resposta = await listarImoveis(filtrosLimpos)
    imoveis.value = resposta.data
    meta.value = resposta.meta
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar os imóveis.')
  } finally {
    carregando.value = false
  }
}

function aplicarFiltros() {
  filtros.page = 1
  carregar()
}

function limparFiltros() {
  filtros.tipo = undefined
  filtros.objetivo = undefined
  filtros.cidade = ''
  filtros.comodos_min = undefined
  filtros.valor_min = undefined
  filtros.valor_max = undefined
  filtros.page = 1
  carregar()
}

function mudarPagina(pagina: number) {
  filtros.page = pagina
  carregar()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(carregar)
</script>

<template>
  <div>
    <div class="cabecalho">
      <h1>Imóveis</h1>
      <RouterLink v-if="auth.podeGerenciarImoveis" class="btn btn-primario" to="/imoveis/novo">
        + Novo imóvel
      </RouterLink>
    </div>

    <form class="card filtros" @submit.prevent="aplicarFiltros">
      <div class="form-grid">
        <div>
          <label>Tipo</label>
          <select v-model="filtros.tipo">
            <option :value="undefined">Todos</option>
            <option value="residencial">Residencial</option>
            <option value="comercial">Comercial</option>
            <option value="rural">Rural</option>
          </select>
        </div>
        <div>
          <label>Objetivo</label>
          <select v-model="filtros.objetivo">
            <option :value="undefined">Todos</option>
            <option value="venda">Venda</option>
            <option value="aluguel">Aluguel</option>
          </select>
        </div>
        <div>
          <label>Cidade</label>
          <input v-model="filtros.cidade" type="text" placeholder="Ex.: Curitiba" />
        </div>
        <div>
          <label>Cômodos (mín.)</label>
          <input v-model.number="filtros.comodos_min" type="number" min="0" />
        </div>
        <div>
          <label>Valor mínimo</label>
          <input v-model.number="filtros.valor_min" type="number" min="0" step="0.01" />
        </div>
        <div>
          <label>Valor máximo</label>
          <input v-model.number="filtros.valor_max" type="number" min="0" step="0.01" />
        </div>
      </div>
      <div class="filtros__acoes">
        <button type="submit" class="btn btn-primario btn-sm">Filtrar</button>
        <button type="button" class="btn btn-secundario btn-sm" @click="limparFiltros">Limpar</button>
      </div>
    </form>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

    <div v-if="carregando" class="pagina-carregando">Carregando imóveis...</div>
    <div v-else-if="imoveis.length === 0" class="pagina-vazia">Nenhum imóvel encontrado com esses filtros.</div>
    <div v-else class="grid grid-imoveis">
      <ImovelCard v-for="imovel in imoveis" :key="imovel.id" :imovel="imovel" />
    </div>

    <Pagination v-if="meta" :meta="meta" @mudar-pagina="mudarPagina" />
  </div>
</template>

<style scoped>
.cabecalho {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.filtros {
  margin-bottom: 1.5rem;
}

.filtros__acoes {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.9rem;
}
</style>
