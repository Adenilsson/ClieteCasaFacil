<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { listarUsuarios, removerUsuario } from '@/api/usuarios'
import { mensagemDeErro } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import Pagination from '@/components/Pagination.vue'
import type { PaginatedMeta, Usuario } from '@/types/api'

const auth = useAuthStore()

const usuarios = ref<Usuario[]>([])
const meta = ref<PaginatedMeta | null>(null)
const filtroRole = ref('')
const pagina = ref(1)
const carregando = ref(true)
const erro = ref('')
const removendoId = ref<number | null>(null)

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await listarUsuarios({ role: filtroRole.value || undefined, page: pagina.value })
    usuarios.value = resposta.data
    meta.value = resposta.meta
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar os usuários.')
  } finally {
    carregando.value = false
  }
}

function filtrar() {
  pagina.value = 1
  carregar()
}

function mudarPagina(p: number) {
  pagina.value = p
  carregar()
}

async function excluir(usuario: Usuario) {
  if (!confirm(`Remover o usuário "${usuario.name}"?`)) return

  removendoId.value = usuario.id
  erro.value = ''
  try {
    await removerUsuario(usuario.id)
    await carregar()
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível remover este usuário.')
  } finally {
    removendoId.value = null
  }
}

onMounted(carregar)
</script>

<template>
  <div>
    <h1>Usuários</h1>

    <form class="busca" @submit.prevent="filtrar">
      <select v-model="filtroRole">
        <option value="">Todos os perfis</option>
        <option value="admin">Admin</option>
        <option value="corretor">Corretor</option>
        <option value="cliente">Cliente</option>
      </select>
      <button type="submit" class="btn btn-secundario btn-sm">Filtrar</button>
    </form>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

    <div v-if="carregando" class="pagina-carregando">Carregando...</div>
    <div v-else-if="usuarios.length === 0" class="pagina-vazia">Nenhum usuário encontrado.</div>
    <div v-else class="card">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Perfil</th>
            <th>Ativo</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in usuarios" :key="u.id">
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td><span class="badge">{{ u.role }}</span></td>
            <td>{{ u.ativo ? 'Sim' : 'Não' }}</td>
            <td class="acoes-linha">
              <RouterLink class="btn btn-secundario btn-sm" :to="`/usuarios/${u.id}/editar`">Editar</RouterLink>
              <button
                v-if="auth.usuario?.id !== u.id"
                class="btn btn-perigo btn-sm"
                :disabled="removendoId === u.id"
                @click="excluir(u)"
              >
                {{ removendoId === u.id ? '...' : 'Remover' }}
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
.busca {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  max-width: 320px;
}

.acoes-linha {
  display: flex;
  gap: 0.4rem;
}
</style>
