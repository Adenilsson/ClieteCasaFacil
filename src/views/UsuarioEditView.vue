<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import axios from 'axios'
import { atualizarUsuario, buscarUsuario } from '@/api/usuarios'
import { mensagemDeErro } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import type { DadosUsuario } from '@/api/usuarios'
import type { ErroValidacao, Usuario } from '@/types/api'

const props = defineProps<{ id: string }>()
const auth = useAuthStore()

const usuarioCarregado = ref<Usuario | null>(null)
const lockVersion = ref<number | null>(null)
const conflitoVersaoAtual = ref<number | null>(null)

const form = reactive<DadosUsuario>({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  telefone: '',
  role: 'cliente',
  ativo: true,
})

const carregando = ref(true)
const salvando = ref(false)
const erro = ref('')
const sucesso = ref('')

const ehProprioUsuario = computed(() => auth.usuario?.id === Number(props.id))
const podeEditarPerfil = computed(() => auth.isAdmin || ehProprioUsuario.value)

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const usuario = await buscarUsuario(props.id)
    usuarioCarregado.value = usuario
    form.name = usuario.name
    form.email = usuario.email
    form.telefone = usuario.telefone ?? ''
    form.role = usuario.role
    form.ativo = usuario.ativo
    lockVersion.value = usuario.lock_version
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar este usuário.')
  } finally {
    carregando.value = false
  }
}

async function salvar() {
  if (lockVersion.value === null) return

  erro.value = ''
  sucesso.value = ''
  conflitoVersaoAtual.value = null
  salvando.value = true

  const payload: DadosUsuario = {
    name: form.name,
    email: form.email,
    telefone: form.telefone,
  }
  if (form.password) {
    payload.password = form.password
    payload.password_confirmation = form.password_confirmation
  }
  if (auth.isAdmin) {
    payload.role = form.role
    payload.ativo = form.ativo
  }

  try {
    const atualizado = await atualizarUsuario(props.id, payload, lockVersion.value)
    lockVersion.value = atualizado.lock_version
    usuarioCarregado.value = atualizado
    auth.definirUsuarioLocal(atualizado)
    form.password = ''
    form.password_confirmation = ''
    sucesso.value = 'Dados atualizados com sucesso.'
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

onMounted(carregar)
</script>

<template>
  <div v-if="carregando" class="pagina-carregando">Carregando...</div>
  <div v-else-if="!podeEditarPerfil" class="alerta alerta-erro">Você não tem permissão para editar este usuário.</div>
  <div v-else class="form-imovel">
    <h1>Editar usuário</h1>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>
    <div v-if="sucesso" class="alerta alerta-sucesso">{{ sucesso }}</div>

    <div v-if="conflitoVersaoAtual !== null" class="alerta alerta-aviso">
      Este usuário foi alterado por outra pessoa desde que você abriu esta tela. Seus dados foram mantidos.
      <button class="btn btn-primario btn-sm" style="margin-top: 0.5rem" @click="usarVersaoMaisRecenteEtentarNovamente">
        Usar versão mais recente e salvar novamente
      </button>
    </div>

    <form class="card" @submit.prevent="salvar">
      <div class="form-grid">
        <div>
          <label>Nome</label>
          <input v-model="form.name" type="text" required maxlength="255" />
        </div>
        <div>
          <label>E-mail</label>
          <input v-model="form.email" type="email" required />
        </div>
        <div>
          <label>Telefone</label>
          <input v-model="form.telefone" type="text" maxlength="20" />
        </div>
        <div v-if="auth.isAdmin">
          <label>Perfil</label>
          <select v-model="form.role">
            <option value="admin">Admin</option>
            <option value="corretor">Corretor</option>
            <option value="cliente">Cliente</option>
          </select>
        </div>
        <div v-if="auth.isAdmin">
          <label>Ativo</label>
          <select v-model="form.ativo">
            <option :value="true">Sim</option>
            <option :value="false">Não</option>
          </select>
        </div>
        <div>
          <label>Nova senha (opcional)</label>
          <input v-model="form.password" type="password" minlength="8" autocomplete="new-password" />
        </div>
        <div>
          <label>Confirmar nova senha</label>
          <input v-model="form.password_confirmation" type="password" minlength="8" autocomplete="new-password" />
        </div>
      </div>

      <div class="form-imovel__acoes">
        <button type="submit" class="btn btn-primario" :disabled="salvando">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
      </div>
    </form>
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
  margin-top: 1.25rem;
}
</style>
