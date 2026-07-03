import { http } from './http'

export interface Configuracoes {
  max_imagens_por_imovel: number
}

export async function buscarConfiguracoes(): Promise<Configuracoes> {
  const { data } = await http.get<Configuracoes>('/configuracoes')
  return data
}

export async function atualizarConfiguracoes(maxImagensPorImovel: number): Promise<Configuracoes> {
  const { data } = await http.put<Configuracoes>('/configuracoes', {
    max_imagens_por_imovel: maxImagensPorImovel,
  })
  return data
}
