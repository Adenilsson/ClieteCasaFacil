import { http } from './http'
import type { Usuario } from '@/types/api'

export interface CredenciaisLogin {
  email: string
  password: string
}

export interface DadosRegistro {
  name: string
  email: string
  password: string
  password_confirmation: string
  telefone?: string
}

export interface RespostaAuth {
  usuario: Usuario
  token: string
}

export async function login(dados: CredenciaisLogin): Promise<RespostaAuth> {
  const { data } = await http.post<RespostaAuth>('/auth/login', dados)
  return data
}

export async function registrar(dados: DadosRegistro): Promise<RespostaAuth> {
  const { data } = await http.post<RespostaAuth>('/auth/registrar', dados)
  return data
}

export async function logout(): Promise<void> {
  await http.post('/auth/logout')
}

export async function usuarioAutenticado(): Promise<Usuario> {
  const { data } = await http.get<Usuario>('/auth/me')
  return data
}
