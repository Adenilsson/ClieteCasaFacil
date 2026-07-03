import { http } from './http'
import type { Paginated, Usuario } from '@/types/api'

export interface DadosUsuario {
  name?: string
  email?: string
  password?: string
  password_confirmation?: string
  telefone?: string | null
  role?: string
  ativo?: boolean
}

export async function listarUsuarios(params: { role?: string; page?: number } = {}): Promise<Paginated<Usuario>> {
  const { data } = await http.get<Paginated<Usuario>>('/usuarios', { params })
  return data
}

export async function buscarUsuario(id: number | string): Promise<Usuario> {
  const { data } = await http.get<Usuario>(`/usuarios/${id}`)
  return data
}

export async function atualizarUsuario(
  id: number | string,
  dados: DadosUsuario,
  lockVersion: number,
): Promise<Usuario> {
  const { data } = await http.put<Usuario>(`/usuarios/${id}`, { ...dados, lock_version: lockVersion })
  return data
}

export async function removerUsuario(id: number | string): Promise<void> {
  await http.delete(`/usuarios/${id}`)
}

export interface DadosNovoUsuario {
  name: string
  email: string
  password: string
  telefone?: string | null
  role: string
}

/** Admin cadastra um usuário direto (ex.: corretor), sem passar pelo autoregistro. */
export async function criarUsuario(dados: DadosNovoUsuario): Promise<Usuario> {
  const { data } = await http.post<Usuario>('/usuarios', dados)
  return data
}

export async function bloquearUsuario(id: number | string): Promise<Usuario> {
  const { data } = await http.patch<Usuario>(`/usuarios/${id}/bloquear`)
  return data
}

export async function desbloquearUsuario(id: number | string): Promise<Usuario> {
  const { data } = await http.patch<Usuario>(`/usuarios/${id}/desbloquear`)
  return data
}
