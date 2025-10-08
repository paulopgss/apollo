# Serviços - Apollo

## Estrutura de Integração com Backend

### 🔥 Firebase Authentication
- **Arquivo**: `src/lib/firebase.ts`
- **Serviço**: `src/services/auth.service.ts`
- Autenticação de usuários via Firebase
- Sincronização automática com backend Prometheus

### 🔌 tRPC Client
- **Arquivo**: `src/lib/trpc.ts`
- Cliente tRPC configurado com type-safety completo
- Suporta autenticação via Bearer Token ou API Key

### 📦 Providers

#### TrpcProvider
- Configura React Query + tRPC
- Habilita React Query Devtools
- Cache configurado com 1 minuto de stale time

#### AuthProvider
- Observa mudanças no estado de autenticação
- Sincroniza token do Firebase com localStorage
- Gerencia estado global de autenticação

### 🎣 Hooks

#### useAuth
- Hook Zustand para gerenciar estado de autenticação
- Métodos: `login`, `register`, `logout`
- Estado: `user`, `isLoading`, `isAuthenticated`

#### useProtectedRoute
- Redireciona usuários não autenticados para login
- Usado em rotas protegidas

### 🛡️ Proteção de Rotas

```tsx
// src/routes/index.tsx
{
  element: <ProtectedRoute />,
  children: [
    // Todas as rotas aqui são protegidas
  ],
}
```

### 🔐 Headers de Autenticação

O tRPC client adiciona automaticamente:

1. **Bearer Token** (usuário logado):
```typescript
headers: {
  Authorization: 'Bearer {firebase_token}'
}
```

2. **API Key** (desenvolvimento):
```typescript
headers: {
  'x-api-key': '{api_key}'
}
```

### 📝 Exemplo de Uso

#### Login
```tsx
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { login, isLoading } = useAuth();

  const handleLogin = async () => {
    await login('email@example.com', 'password');
  };
}
```

#### Chamadas tRPC
```tsx
import { trpc } from '@/lib/trpc';

function MyComponent() {
  // Query (GET)
  const { data, isLoading } = trpc.user.getMe.useQuery();

  // Mutation (POST/PUT/DELETE)
  const createFarm = trpc.farm.create.useMutation({
    onSuccess: () => {
      toast.success('Fazenda criada!');
    },
  });
}
```

### 🔄 Fluxo de Autenticação

1. Usuário faz login no Firebase
2. Token do Firebase é salvo no localStorage
3. `authService.login()` sincroniza com backend via `auth.login` mutation
4. Estado global é atualizado via Zustand
5. Todas as requisições tRPC incluem o token automaticamente

### ⚙️ Variáveis de Ambiente

```bash
# API
VITE_API_URL=http://localhost:3000/trpc
VITE_API_KEY=your-api-key

# Firebase
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
# etc
```
