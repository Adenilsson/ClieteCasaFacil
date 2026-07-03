<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { listarProprietarios, removerProprietario } from '@/api/proprietarios'
import { mensagemDeErro } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import Pagination from '@/components/Pagination.vue'
import type { PaginatedMeta, Proprietario } from '@/types/api'

const auth = useAuthStore()

const proprietarios = ref<Proprietario[]>([])
const meta = ref<PaginatedMeta | null>(null)
const busca = ref('')
const pagina = ref(1)
const carregando = ref(true)
const erro = ref('')
const removendoId = ref<number | null>(null)

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await listarProprietarios({ busca: busca.value || undefined, page: pagina.value })
    proprietarios.value = resposta.data
    meta.value = resposta.meta
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar os proprietários.')
  } finally {
    carregando.value = false
  }
}

function buscar() {
  pagina.value = 1
  carregar()
}

function mudarPagina(p: number) {
  pagina.value = p
  carregar()
}

async function excluir(proprietario: Proprietario) {
  if (!confirm(`Remover "${proprietario.nome}"?`)) return

  removendoId.value = proprietario.id
  erro.value = ''
  try {
    await removerProprietario(proprietario.id)
    await carregar()
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível remover este proprietário.')
  } finally {
    removendoId.value = null
  }
}

onMounted(carregar)
</script>

<template>
  <div>
    <div class="cabecalho">
      <h1>Proprietários</h1>
      <RouterLink v-if="auth.podeGerenciarImoveis" class="btn btn-primario" to="/proprietarios/novo">
        + Novo proprietário
      </RouterLink>
    </div>

    <form class="busca" @submit.prevent="buscar">
      <input v-model="busca" type="text" placeholder="Buscar por nome, e-mail ou telefone" />
      <button type="submit" class="btn btn-secundario btn-sm">Buscar</button>
    </form>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

    <div v-if="carregando" class="pagina-carregando">Carregando...</div>
    <div v-else-if="proprietarios.length === 0" class="pagina-vazia">Nenhum proprietário encontrado.</div>
    <div v-else class="card">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Telefone</th>
            <th>E-mail</th>
            <th>Cidade</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in proprietarios" :key="p.id">
            <td>{{ p.nome }}</td>
            <td>{{ p.telefone }}</td>
            <td>{{ p.email || '—' }}</td>
            <td>{{ p.endereco.cidade || '—' }}</td>
            <td class="acoes-linha">
              <RouterLink v-if="auth.podeGerenciarImoveis" class="btn btn-secundario btn-sm" :to="`/proprietarios/${p.id}/editar`">
                Editar
              </RouterLink>
              <button
                v-if="auth.isAdmin"
                class="btn btn-perigo btn-sm"
                :disabled="removendoId === p.id"
                @click="excluir(p)"
              >
                {{ removendoId === p.id ? '...' : 'Remover' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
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

.busca {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  max-width: 420px;
}

.acoes-linha {
  display: flex;
  gap: 0.4rem;
}
</style>
