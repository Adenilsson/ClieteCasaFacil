<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { mensagemDeErro } from '@/api/http'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ email: '', password: '' })
const enviando = ref(false)
const erro = ref('')

async function enviar() {
  erro.value = ''
  enviando.value = true
  try {
    await auth.login(form)
    const destino = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(destino)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'E-mail ou senha inválidos.')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="pagina-auth">
    <form class="card" @submit.prevent="enviar">
      <h1>Entrar</h1>
      <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

      <label>E-mail</label>
      <input v-model="form.email" type="email" required autocomplete="username" />

      <label style="margin-top: 0.8rem">Senha</label>
      <input v-model="form.password" type="password" required autocomplete="current-password" />

      <button type="submit" class="btn btn-primario" style="margin-top: 1.2rem; width: 100%" :disabled="enviando">
        {{ enviando ? 'Entrando...' : 'Entrar' }}
      </button>

      <p class="texto-suave" style="margin-top: 1rem; text-align: center">
        Não tem conta? <RouterLink to="/registro">Criar conta</RouterLink>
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
