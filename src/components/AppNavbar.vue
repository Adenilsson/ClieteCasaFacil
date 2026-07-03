<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

async function sair() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="navbar">
    <div class="container navbar__inner">
      <RouterLink to="/" class="navbar__marca">CasaFacil</RouterLink>

      <nav class="navbar__links">
        <RouterLink to="/">Imóveis</RouterLink>
        <RouterLink v-if="auth.autenticado" to="/proprietarios">Proprietários</RouterLink>
        <RouterLink v-if="auth.isAdmin" to="/admin/imoveis">Moderação</RouterLink>
        <RouterLink v-if="auth.isAdmin" to="/admin/corretores">Corretores</RouterLink>
        <RouterLink v-if="auth.isAdmin" to="/usuarios">Usuários</RouterLink>
        <RouterLink v-if="auth.podeGerenciarImoveis" to="/configuracoes">Configurações</RouterLink>
      </nav>

      <div class="navbar__sessao">
        <template v-if="auth.autenticado">
          <RouterLink v-if="auth.usuario" :to="`/usuarios/${auth.usuario.id}/editar`" class="navbar__usuario">
            {{ auth.usuario?.name }}
            <span class="badge">{{ auth.role }}</span>
          </RouterLink>
          <button class="btn btn-secundario btn-sm" @click="sair">Sair</button>
        </template>
        <template v-else>
          <RouterLink class="btn btn-secundario btn-sm" to="/login">Entrar</RouterLink>
          <RouterLink class="btn btn-primario btn-sm" to="/registro">Criar conta</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  background: var(--cor-superficie);
  border-bottom: 1px solid var(--cor-borda);
  margin-bottom: 1.5rem;
}

.navbar__inner {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.85rem 1.25rem;
  flex-wrap: wrap;
}

.navbar__marca {
  font-weight: 700;
  font-size: 1.15rem;
  color: var(--cor-primaria-escura);
  text-decoration: none;
}

.navbar__links {
  display: flex;
  gap: 1rem;
  flex: 1;
  flex-wrap: wrap;
}

.navbar__links a {
  text-decoration: none;
  color: var(--cor-texto-suave);
  font-weight: 600;
  font-size: 0.9rem;
}

.navbar__links a.router-link-exact-active {
  color: var(--cor-primaria);
}

.navbar__sessao {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.navbar__usuario {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--cor-texto);
  text-decoration: none;
}
</style>
