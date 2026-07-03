<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { atualizarProprietario, buscarProprietario, criarProprietario } from '@/api/proprietarios'
import { mensagemDeErro } from '@/api/http'
import type { DadosProprietario } from '@/api/proprietarios'
import type { ErroValidacao, Proprietario } from '@/types/api'

const props = defineProps<{ id?: string }>()
const router = useRouter()

const modoEdicao = computed(() => !!props.id)

const form = reactive<DadosProprietario>({
  nome: '',
  email: '',
  telefone: '',
  documento: '',
  endereco_logradouro: '',
  endereco_numero: '',
  endereco_complemento: '',
  endereco_bairro: '',
  endereco_cidade: '',
  endereco_estado: '',
  endereco_cep: '',
})

const lockVersion = ref<number | null>(null)
const conflitoVersaoAtual = ref<number | null>(null)
const carregando = ref(true)
const salvando = ref(false)
const erro = ref('')
const sucesso = ref('')

function preencher(p: Proprietario) {
  form.nome = p.nome
  form.email = p.email ?? ''
  form.telefone = p.telefone
  form.documento = p.documento ?? ''
  form.endereco_logradouro = p.endereco.logradouro ?? ''
  form.endereco_numero = p.endereco.numero ?? ''
  form.endereco_complemento = p.endereco.complemento ?? ''
  form.endereco_bairro = p.endereco.bairro ?? ''
  form.endereco_cidade = p.endereco.cidade ?? ''
  form.endereco_estado = p.endereco.estado ?? ''
  form.endereco_cep = p.endereco.cep ?? ''
  lockVersion.value = p.lock_version
}

async function carregar() {
  if (!modoEdicao.value || !props.id) {
    carregando.value = false
    return
  }

  carregando.value = true
  erro.value = ''
  try {
    preencher(await buscarProprietario(props.id))
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível carregar o proprietário.')
  } finally {
    carregando.value = false
  }
}

async function salvar() {
  erro.value = ''
  sucesso.value = ''
  conflitoVersaoAtual.value = null
  salvando.value = true

  try {
    if (modoEdicao.value && props.id && lockVersion.value !== null) {
      const atualizado = await atualizarProprietario(props.id, form, lockVersion.value)
      lockVersion.value = atualizado.lock_version
      sucesso.value = 'Proprietário atualizado com sucesso.'
    } else {
      const criado = await criarProprietario(form)
      router.push({ name: 'proprietarios.editar', params: { id: criado.id } })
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

onMounted(carregar)
</script>

<template>
  <div v-if="carregando" class="pagina-carregando">Carregando...</div>
  <div v-else class="form-imovel">
    <h1>{{ modoEdicao ? 'Editar proprietário' : 'Novo proprietário' }}</h1>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>
    <div v-if="sucesso" class="alerta alerta-sucesso">{{ sucesso }}</div>

    <div v-if="conflitoVersaoAtual !== null" class="alerta alerta-aviso">
      Este proprietário foi alterado por outra pessoa desde que você abriu esta tela. Seus dados foram mantidos.
      <button class="btn btn-primario btn-sm" style="margin-top: 0.5rem" @click="usarVersaoMaisRecenteEtentarNovamente">
        Usar versão mais recente e salvar novamente
      </button>
    </div>

    <form class="card" @submit.prevent="salvar">
      <div class="form-grid">
        <div>
          <label>Nome</label>
          <input v-model="form.nome" type="text" required maxlength="150" />
        </div>
        <div>
          <label>Telefone</label>
          <input v-model="form.telefone" type="text" required maxlength="20" />
        </div>
        <div>
          <label>E-mail</label>
          <input v-model="form.email" type="email" maxlength="150" />
        </div>
        <div>
          <label>Documento (CPF/CNPJ)</label>
          <input v-model="form.documento" type="text" maxlength="20" />
        </div>

        <div class="form-grid--full">
          <label>Logradouro</label>
          <input v-model="form.endereco_logradouro" type="text" maxlength="200" />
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
          <input v-model="form.endereco_bairro" type="text" maxlength="100" />
        </div>
        <div>
          <label>Cidade</label>
          <input v-model="form.endereco_cidade" type="text" maxlength="100" />
        </div>
        <div>
          <label>Estado (UF)</label>
          <input v-model="form.endereco_estado" type="text" maxlength="2" style="text-transform: uppercase" />
        </div>
        <div>
          <label>CEP</label>
          <input v-model="form.endereco_cep" type="text" maxlength="9" />
        </div>
      </div>

      <div class="form-imovel__acoes">
        <button type="submit" class="btn btn-primario" :disabled="salvando">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
        <RouterLink class="btn btn-secundario" to="/proprietarios">Cancelar</RouterLink>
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
  display: flex;
  gap: 0.6rem;
  margin-top: 1.25rem;
}
</style>
