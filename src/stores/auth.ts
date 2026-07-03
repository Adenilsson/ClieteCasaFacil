import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { TOKEN_KEY, USUARIO_KEY } from '@/api/http'
import * as authApi from '@/api/auth'
import type { CredenciaisLogin, DadosRegistro } from '@/api/auth'
import type { Usuario } from '@/types/api'

function lerUsuarioSalvo(): Usuario | null {
  const bruto = localStorage.getItem(USUARIO_KEY)
  if (!bruto) return null

  try {
    return JSON.parse(bruto) as Usuario
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const usuario = ref<Usuario | null>(lerUsuarioSalvo())
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))

  const autenticado = computed(() => !!token.value)
  const role = computed(() => usuario.value?.role ?? null)
  const isAdmin = computed(() => role.value === 'admin')
  const isCorretor = computed(() => role.value === 'corretor')
  const podeGerenciarImoveis = computed(() => isAdmin.value || isCorretor.value)

  function persistir(dados: { usuario: Usuario; token: string }) {
    usuario.value = dados.usuario
    token.value = dados.token
    localStorage.setItem(TOKEN_KEY, dados.token)
    localStorage.setItem(USUARIO_KEY, JSON.stringify(dados.usuario))
  }

  async function login(credenciais: CredenciaisLogin) {
    const resposta = await authApi.login(credenciais)
    persistir(resposta)
  }

  async function registrar(dados: DadosRegistro) {
    const resposta = await authApi.registrar(dados)
    persistir(resposta)
  }

  function limparSessao() {
    usuario.value = null
    token.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USUARIO_KEY)
  }

  async function logout() {
    try {
      await authApi.logout()
    } finally {
      limparSessao()
    }
  }

  async function atualizarUsuarioAtual() {
    if (!token.value) return
    const atual = await authApi.usuarioAutenticado()
    usuario.value = atual
    localStorage.setItem(USUARIO_KEY, JSON.stringify(atual))
  }

  /** Atualiza só os dados em memória/localStorage, sem chamar a API de novo. */
  function definirUsuarioLocal(dados: Usuario) {
    if (usuario.value?.id !== dados.id) return
    usuario.value = dados
    localStorage.setItem(USUARIO_KEY, JSON.stringify(dados))
  }

  return {
    usuario,
    token,
    autenticado,
    role,
    isAdmin,
    isCorretor,
    podeGerenciarImoveis,
    login,
    registrar,
    logout,
    limparSessao,
    atualizarUsuarioAtual,
    definirUsuarioLocal,
  }
})
