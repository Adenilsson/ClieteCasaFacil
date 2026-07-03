<script setup lang="ts">
import { computed, ref } from 'vue'
import { adicionarImagens, removerImagem } from '@/api/imoveis'
import { mensagemDeErro } from '@/api/http'
import type { ImovelImagem } from '@/types/api'

const props = defineProps<{
  imovelId: number
  imagens: ImovelImagem[]
  limite: number
}>()

const emit = defineEmits<{ atualizado: [imagens: ImovelImagem[]] }>()

const enviando = ref(false)
const removendoId = ref<number | null>(null)
const erro = ref('')
const inputArquivo = ref<HTMLInputElement | null>(null)

const disponiveis = computed(() => Math.max(0, props.limite - props.imagens.length))

async function aoSelecionarArquivos(evento: Event) {
  erro.value = ''
  const alvo = evento.target as HTMLInputElement
  const arquivos = Array.from(alvo.files ?? [])
  if (arquivos.length === 0) return

  if (arquivos.length > disponiveis.value) {
    erro.value = `Você selecionou ${arquivos.length} imagem(ns), mas só há espaço para mais ${disponiveis.value} (limite: ${props.limite}).`
    if (inputArquivo.value) inputArquivo.value.value = ''
    return
  }

  enviando.value = true
  try {
    const novas = await adicionarImagens(props.imovelId, arquivos)
    emit('atualizado', [...props.imagens, ...novas])
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível enviar as imagens.')
  } finally {
    enviando.value = false
    if (inputArquivo.value) inputArquivo.value.value = ''
  }
}

async function remover(imagem: ImovelImagem) {
  if (!confirm('Remover esta imagem?')) return

  removendoId.value = imagem.id
  erro.value = ''
  try {
    await removerImagem(props.imovelId, imagem.id)
    emit(
      'atualizado',
      props.imagens.filter((i) => i.id !== imagem.id),
    )
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível remover a imagem.')
  } finally {
    removendoId.value = null
  }
}
</script>

<template>
  <div class="uploader">
    <p class="texto-suave uploader__contador">
      {{ imagens.length }} de {{ limite }} imagens usadas
      <span v-if="disponiveis === 0">— limite atingido</span>
    </p>

    <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

    <div class="uploader__grid">
      <div v-for="imagem in imagens" :key="imagem.id" class="uploader__item">
        <img :src="imagem.url" :alt="imagem.nome_original ?? 'Imagem do imóvel'" />
        <span v-if="imagem.capa" class="badge uploader__capa">Capa</span>
        <button
          type="button"
          class="btn btn-perigo btn-sm uploader__remover"
          :disabled="removendoId === imagem.id"
          @click="remover(imagem)"
        >
          {{ removendoId === imagem.id ? '...' : 'Remover' }}
        </button>
      </div>
    </div>

    <label v-if="disponiveis > 0" class="uploader__input-label">
      {{ enviando ? 'Enviando...' : `Adicionar imagens (até ${disponiveis})` }}
      <input
        ref="inputArquivo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        :disabled="enviando"
        @change="aoSelecionarArquivos"
      />
    </label>
  </div>
</template>

<style scoped>
.uploader__contador {
  margin: 0 0 0.6rem;
  font-size: 0.85rem;
}

.uploader__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.75rem;
  margin-bottom: 0.9rem;
}

.uploader__item {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--cor-borda);
  aspect-ratio: 1 / 1;
}

.uploader__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.uploader__capa {
  position: absolute;
  top: 6px;
  left: 6px;
  background: var(--cor-primaria);
  color: #fff;
}

.uploader__remover {
  position: absolute;
  bottom: 6px;
  right: 6px;
  left: 6px;
}

.uploader__input-label {
  display: inline-block;
  padding: 0.55rem 1rem;
  border-radius: 8px;
  border: 1px dashed var(--cor-borda);
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--cor-primaria-escura);
}

.uploader__input-label input {
  display: none;
}
</style>
