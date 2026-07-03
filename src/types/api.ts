export type Role = 'admin' | 'corretor' | 'cliente'

export type TipoImovel = 'residencial' | 'comercial' | 'rural'
export type ObjetivoImovel = 'venda' | 'aluguel'
export type StatusImovel = 'disponivel' | 'reservado' | 'vendido' | 'alugado' | 'inativo'
export type SituacaoPublicacao = 'pendente' | 'publicado' | 'bloqueado'

export interface Endereco {
  logradouro: string
  numero: string | null
  complemento: string | null
  bairro: string
  cidade: string
  estado: string
  cep: string
}

export interface Usuario {
  id: number
  name: string
  email: string
  telefone: string | null
  role: Role
  ativo: boolean
  lock_version: number
  criado_em: string
  atualizado_em: string
}

export interface Proprietario {
  id: number
  nome: string
  email: string | null
  telefone: string
  documento: string | null
  endereco: Endereco
  lock_version: number
  criado_em: string
  atualizado_em: string
}

export interface ImovelImagem {
  id: number
  url: string
  nome_original: string | null
  ordem: number
  capa: boolean
}

export interface Imovel {
  id: number
  titulo: string
  descricao: string | null
  tipo: TipoImovel
  objetivo: ObjetivoImovel
  status: StatusImovel
  // Laravel serializa decimal:2 como string (evita erro de ponto flutuante).
  valor: string | null
  numero_comodos: number
  endereco: Endereco
  limite_imagens: number
  total_imagens?: number
  imagens: ImovelImagem[]
  proprietario?: Proprietario
  cadastrado_por?: Usuario
  max_imagens?: number | null
  proprietario_id?: number

  // Moderação: só aparece pro cliente depois que um admin publica.
  publicado: boolean
  publicado_em: string | null
  tempo_publicado: string | null
  bloqueado: boolean
  bloqueado_motivo: string | null
  situacao: SituacaoPublicacao

  lock_version: number
  criado_em: string
  atualizado_em: string
}

export interface PaginatedLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

export interface PaginatedMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface Paginated<T> {
  data: T[]
  links: PaginatedLinks
  meta: PaginatedMeta
}

export interface ImoveisFiltros {
  tipo?: TipoImovel
  objetivo?: ObjetivoImovel
  status?: StatusImovel
  situacao?: SituacaoPublicacao
  cidade?: string
  comodos_min?: number
  valor_min?: number
  valor_max?: number
  proprietario_id?: number
  por_pagina?: number
  page?: number
}

export interface ErroValidacao {
  message: string
  errors?: Record<string, string[]>
  lock_version_atual?: number
}
