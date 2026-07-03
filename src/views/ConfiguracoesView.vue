<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { atualizarConfiguracoes, buscarConfiguracoes } from '@/api/configuracoes'
import { mensagemDeErro } from '@/api/http'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const maxImagens = ref(10)
const carregando = ref(true)
const salvando = ref(false)
const erro = ref('')
const sucesso = ref('')

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const dados = await buscarConfiguracoes()
    maxImagens.value = dados.max_imagens_por_imovel
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar as configurações.')
  } finally {
    carregando.value = false
  }
}

async function salvar() {
  erro.value = ''
  sucesso.value = ''
  salvando.value = true
  try {
    const dados = await atualizarConfiguracoes(maxImagens.value)
    maxImagens.value = dados.max_imagens_por_imovel
    sucesso.value = 'Configuração atualizada. Vale para todos os imóveis que não têm um limite próprio definido.'
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível salvar.')
  } finally {
    salvando.value = false
  }
}

onMounted(carregar)
</script>

<template>
  <div class="form-imovel">
    <h1>Configurações</h1>

    <div v-if="carregando" class="pagina-carregando">Carregando...</div>
    <form v-else class="card" @submit.prevent="salvar">
      <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>
      <div v-if="sucesso" class="alerta alerta-sucesso">{{ sucesso }}</div>

      <label>Número máximo de imagens por imóvel (padrão global)</label>
      <input v-model.number="maxImagens" type="number" min="1" max="100" :disabled="!auth.isAdmin" />
      <p class="texto-suave" style="margin-top: 0.5rem">
        Um imóvel específico pode sobrescrever esse limite individualmente (campo "Limite de imagens" no cadastro do
        imóvel).
      </p>

      <button v-if="auth.isAdmin" type="submit" class="btn btn-primario" style="margin-top: 1rem" :disabled="salvando">
        {{ salvando ? 'Salvando...' : 'Salvar' }}
      </button>
      <p v-else class="texto-suave" style="margin-top: 1rem">Somente administradores podem alterar este valor.</p>
    </form>
  </div>
</template>

<style scoped>
.form-imovel {
  max-width: 480px;
}
</style>
