import { http } from './http'
import type { Imovel, ImovelImagem, ImoveisFiltros, Paginated } from '@/types/api'

export interface DadosImovel {
  titulo: string
  descricao?: string | null
  tipo: string
  objetivo: string
  status?: string
  valor?: number | string | null
  numero_comodos: number
  endereco_logradouro: string
  endereco_numero?: string | null
  endereco_complemento?: string | null
  endereco_bairro: string
  endereco_cidade: string
  endereco_estado: string
  endereco_cep: string
  max_imagens?: number | null
  proprietario_id: number
}

export async function listarImoveis(filtros: ImoveisFiltros = {}): Promise<Paginated<Imovel>> {
  const { data } = await http.get<Paginated<Imovel>>('/imoveis', { params: filtros })
  return data
}

export async function buscarImovel(id: number | string): Promise<Imovel> {
  const { data } = await http.get<Imovel>(`/imoveis/${id}`)
  return data
}

export async function criarImovel(dados: DadosImovel): Promise<Imovel> {
  const { data } = await http.post<Imovel>('/imoveis', dados)
  return data
}

export async function atualizarImovel(
  id: number | string,
  dados: Partial<DadosImovel>,
  lockVersion: number,
): Promise<Imovel> {
  const { data } = await http.put<Imovel>(`/imoveis/${id}`, { ...dados, lock_version: lockVersion })
  return data
}

export async function removerImovel(id: number | string): Promise<void> {
  await http.delete(`/imoveis/${id}`)
}

export async function adicionarImagens(id: number | string, arquivos: File[]): Promise<ImovelImagem[]> {
  const form = new FormData()
  arquivos.forEach((arquivo) => form.append('imagens[]', arquivo))

  const { data } = await http.post<ImovelImagem[]>(`/imoveis/${id}/imagens`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return data
}

export async function removerImagem(imovelId: number | string, imagemId: number): Promise<void> {
  await http.delete(`/imoveis/${imovelId}/imagens/${imagemId}`)
}

// --- Moderação (admin) --------------------------------------------------

export async function publicarImovel(id: number | string): Promise<Imovel> {
  const { data } = await http.patch<Imovel>(`/imoveis/${id}/publicar`)
  return data
}

export async function despublicarImovel(id: number | string): Promise<Imovel> {
  const { data } = await http.patch<Imovel>(`/imoveis/${id}/despublicar`)
  return data
}

export async function bloquearImovel(id: number | string, motivo?: string): Promise<Imovel> {
  const { data } = await http.patch<Imovel>(`/imoveis/${id}/bloquear`, { motivo })
  return data
}

export async function desbloquearImovel(id: number | string): Promise<Imovel> {
  const { data } = await http.patch<Imovel>(`/imoveis/${id}/desbloquear`)
  return data
}
