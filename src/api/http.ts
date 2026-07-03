import axios, { AxiosError } from 'axios'

export const TOKEN_KEY = 'casafacil_token'
export const USUARIO_KEY = 'casafacil_usuario'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: 'application/json',
  },
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers = config.headers ?? ({} as typeof config.headers)
    ;(config.headers as Record<string, string>).Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USUARIO_KEY)

      if (!window.location.hash.startsWith('#/login')) {
        window.location.hash = '#/login'
      }
    }

    return Promise.reject(error)
  },
)

/**
 * Extrai uma mensagem legível de um erro do axios, incluindo os detalhes
 * de validação (422) que a API retorna em `errors`.
 */
export function mensagemDeErro(erro: unknown, fallback = 'Ocorreu um erro inesperado.'): string {
  if (axios.isAxiosError(erro)) {
    const dados = erro.response?.data as { message?: string; errors?: Record<string, string[]> } | undefined

    if (dados?.errors) {
      return Object.values(dados.errors).flat().join(' ')
    }

    if (dados?.message) {
      return dados.message
    }
  }

  return fallback
}
