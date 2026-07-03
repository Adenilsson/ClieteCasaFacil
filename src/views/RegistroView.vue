<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { mensagemDeErro } from '@/api/http'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  telefone: '',
})
const enviando = ref(false)
const erro = ref('')

async function enviar() {
  erro.value = ''
  enviando.value = true
  try {
    await auth.registrar(form)
    router.push('/')
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível criar a conta.')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="pagina-auth">
    <form class="card" @submit.prevent="enviar">
      <h1>Criar conta</h1>
      <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

      <label>Nome</label>
      <input v-model="form.name" type="text" required maxlength="255" />

      <label style="margin-top: 0.8rem">E-mail</label>
      <input v-model="form.email" type="email" required autocomplete="username" />

      <label style="margin-top: 0.8rem">Telefone</label>
      <input v-model="form.telefone" type="text" maxlength="20" />

      <label style="margin-top: 0.8rem">Senha</label>
      <input v-model="form.password" type="password" required minlength="8" autocomplete="new-password" />

      <label style="margin-top: 0.8rem">Confirmar senha</label>
      <input v-model="form.password_confirmation" type="password" required minlength="8" autocomplete="new-password" />

      <button type="submit" class="btn btn-primario" style="margin-top: 1.2rem; width: 100%" :disabled="enviando">
        {{ enviando ? 'Criando...' : 'Criar conta' }}
      </button>

      <p class="texto-suave" style="margin-top: 1rem; text-align: center">
        Já tem conta? <RouterLink to="/login">Entrar</RouterLink>
      </p>
    </form>
  </div>
</template>

<style scoped>
.pagina-auth {
  display: flex;
  justify-content: center;
  padding: 3rem 1rem;
}

.pagina-auth .card {
  width: 100%;
  max-width: 380px;
}
</style>
