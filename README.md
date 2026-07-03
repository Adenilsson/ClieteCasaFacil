# Cliente CasaFacil

Front-end em Vue 3 + Vite + TypeScript para consumir a [API CasaFacil](../CasaFacil/API.md) (Laravel).

## Setup

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL se a API não estiver em localhost:8000/api
npm run dev
```

Abre em `http://localhost:5173`. A API precisa estar rodando (`php artisan serve` no projeto `CasaFacil`) — o CORS da API já está configurado (`config/cors.php` + `CORS_ALLOWED_ORIGINS` no `.env`) para aceitar `http://localhost:5173`. Se você rodar o front em outra porta/host, adicione essa origem em `CORS_ALLOWED_ORIGINS` no `.env` da API.

Outros comandos: `npm run build` (gera `dist/`, roda o type-check via `vue-tsc`), `npm run typecheck`, `npm run preview`.

## O que tem aqui

- **Autenticação**: login/registro via Sanctum (token Bearer guardado no `localStorage`), guardas de rota por perfil (`admin`, `corretor`, `cliente`) em `src/router/index.ts`.
- **Imóveis**: listagem pública com filtros (tipo, objetivo, cidade, cômodos, faixa de valor), detalhe com galeria, formulário de criar/editar, upload de imagens respeitando o limite configurável.
- **Proprietários**: CRUD com busca.
- **Usuários**: gestão (admin) e edição do próprio perfil.
- **Configurações**: tela para o admin ajustar o número máximo de imagens por imóvel.

## Controle de concorrência (lock otimista) no cliente

Todo recurso que tem `lock_version` (imóvel, proprietário, usuário) guarda esse valor ao carregar o formulário e o reenvia no `PUT`. Se a API responder `409` (alguém salvou uma alteração no meio-tempo), a tela mostra um aviso e o botão **"Usar versão mais recente e salvar novamente"** — ele atualiza a versão local com a mais recente do servidor e reenvia os dados que você já tinha preenchido, sem perder o que foi digitado.

## Observação

Este ambiente não tinha acesso ao registro do npm para rodar `npm install`/`npm run build` e validar a compilação — o código foi revisado manualmente (tipos, imports, fluxo de dados) mas ainda não foi buildado. Rode `npm run typecheck` localmente depois do `npm install` para pegar qualquer erro de tipo antes de usar.
