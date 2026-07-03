import { http } from './http'
import type { Paginated, Proprietario } from '@/types/api'

export interface DadosProprietario {
  nome: string
  email?: string | null
  telefone: string
  documento?: string | null
  endereco_logradouro?: string | null
  endereco_numero?: string | null
  endereco_complemento?: string | null
  endereco_bairro?: string | null
  endereco_cidade?: string | null
  endereco_estado?: string | null
  endereco_cep?: string | null
}

export async function listarProprietarios(
  params: { busca?: string; page?: number; por_pagina?: number } = {},
): Promise<Paginated<Proprietario>> {
  const { data } = await http.get<Paginated<Proprietario>>('/proprietarios', { params })
  return data
}

export async function buscarProprietario(id: number | string): Promise<Proprietario> {
  const { data } = await http.get<Proprietario>(`/proprietarios/${id}`)
  return data
}

export async function criarProprietario(dados: DadosProprietario): Promise<Proprietario> {
  const { data } = await http.post<Proprietario>('/proprietarios', dados)
  return data
}

export async function atualizarProprietario(
  id: number | string,
  dados: Partial<DadosProprietario>,
  lockVersion: number,
): Promise<Proprietario> {
  const { data } = await http.put<Proprietario>(`/proprietarios/${id}`, { ...dados, lock_version: lockVersion })
  return data
}

export async function removerProprietario(id: number | string): Promise<void> {
  await http.delete(`/proprietarios/${id}`)
}
