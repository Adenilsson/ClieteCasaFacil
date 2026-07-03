<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { bloquearUsuario, criarUsuario, desbloquearUsuario, listarUsuarios, removerUsuario } from '@/api/usuarios'
import { mensagemDeErro } from '@/api/http'
import type { Usuario } from '@/types/api'

const corretores = ref<Usuario[]>([])
const carregando = ref(true)
const erro = ref('')
const processandoId = ref<number | null>(null)

const mostrarFormulario = ref(false)
const salvando = ref(false)
const erroFormulario = ref('')

const novoCorretor = reactive({
  name: '',
  email: '',
  telefone: '',
  password: '',
})

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await listarUsuarios({ role: 'corretor', page: 1 })
    corretores.value = resposta.data
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar os corretores.')
  } finally {
    carregando.value = false
  }
}

async function cadastrar() {
  erroFormulario.value = ''
  salvando.value = true
  try {
    await criarUsuario({ ...novoCorretor, role: 'corretor' })
    novoCorretor.name = ''
    novoCorretor.email = ''
    novoCorretor.telefone = ''
    novoCorretor.password = ''
    mostrarFormulario.value = false
    await carregar()
  } catch (e) {
    erroFormulario.value = mensagemDeErro(e, 'Não foi possível cadastrar o corretor.')
  } finally {
    salvando.value = false
  }
}

async function alternarBloqueio(corretor: Usuario) {
  processandoId.value = corretor.id
  erro.value = ''
  try {
    const atualizado = corretor.ativo ? await bloquearUsuario(corretor.id) : await desbloquearUsuario(corretor.id)
    Object.assign(corretor, atualizado)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível alterar o bloqueio deste corretor.')
  } finally {
    processandoId.value = null
  }
}

async function excluir(corretor: Usuario) {
  if (!confirm(`Remover o corretor "${corretor.name}"? Essa ação não pode ser desfeita.`)) return

  processandoId.value = corretor.id
  erro.value = ''
  try {
    await removerUsuario(corretor.id)
    await carregar()
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível remover este corretor.')
  } finally {
    processandoId.value = null
  }
}

onMounted(carregar)
</script>

<template>
  <div>
    <div class="cabecalho">
      <h1>Corretores</h1>
      <button class="btn btn-primario" @click="mostrarFormulario = !mostrarFormulario">
        {{ mostrarFormulario ? 'Cancelar' : '+ Novo corretor' }}
      </button>
    </div>

    <form v-if="mostrarFormulario" class="card novo-corretor" @submit.prevent="cadastrar">
      <div v-if="erroFormulario" class="alerta alerta-erro">{{ erroFormulario }}</div>
      <div class="form-grid">
        <div>
          <label>Nome</label>
          <input v-model="novoCorretor.name" type="text" required maxlength="255" />
        </div>
        <div>
          <label>E-mail</label>
          <input v-model="novoCorretor.email" type="email" required />
        </div>
        <div>
          <label>Telefone</label>
          <input v-model="novoCorretor.telefone" type="text" maxlength="20" />
        </div>
        <div>
          <label>Senha inicial</label>
          <input v-model="novoCorretor.password" type="password" required minlength="8" />
        </div>
      </div>
      <button type="submit" class="btn btn-primario btn-sm" style="margin-top: 1rem" :disabled="salvando">
        {{ salvando ? 'Cadastrando...' : 'Cadastrar corretor' }}
      </button>
    </form>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

    <div v-if="carregando" class="pagina-carregando">Carregando...</div>
    <div v-else-if="corretores.length === 0" class="pagina-vazia">Nenhum corretor cadastrado ainda.</div>
    <div v-else class="card">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Telefone</th>
            <th>Situação</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in corretores" :key="c.id">
            <td>{{ c.name }}</td>
            <td>{{ c.email }}</td>
            <td>{{ c.telefone || '—' }}</td>
            <td>
              <span class="badge" :style="!c.ativo ? 'background:var(--cor-erro-fundo);color:var(--cor-erro)' : ''">
                {{ c.ativo ? 'Ativo' : 'Bloqueado' }}
              </span>
            </td>
            <td class="acoes-linha">
              <RouterLink class="btn btn-secundario btn-sm" :to="`/usuarios/${c.id}/editar`">Editar</RouterLink>
              <button
                class="btn btn-sm"
                :class="c.ativo ? 'btn-perigo' : 'btn-secundario'"
                :disabled="processandoId === c.id"
                @click="alternarBloqueio(c)"
              >
                {{ c.ativo ? 'Bloquear' : 'Desbloquear' }}
              </button>
              <button class="btn btn-perigo btn-sm" :disabled="processandoId === c.id" @click="excluir(c)">Excluir</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.cabecalho {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.novo-corretor {
  margin-bottom: 1.25rem;
}

.acoes-linha {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}
</style>
