# Guia de Integração - Apollo + Prometheus

## Conectando Frontend com Backend

### 1️⃣ Configuração Inicial

#### Backend (Prometheus)
```bash
cd prometheus
yarn install
yarn prisma:generate
yarn dev  # Roda em http://localhost:3000
```

#### Frontend (Apollo)
```bash
cd apollo
yarn install
cp .env.example .env
# Configure as variáveis de ambiente
yarn dev  # Roda em http://localhost:5173
```

### 2️⃣ Variáveis de Ambiente (.env)

```bash
# Apollo .env
VITE_API_URL=http://localhost:3000/trpc
VITE_API_KEY=your-secret-api-key-here  # Mesmo do Prometheus

# Firebase (configure com suas credenciais)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3️⃣ Type Safety

O tRPC garante type-safety completo entre frontend e backend:

```typescript
// src/lib/trpc.ts
import type { AppRouter } from '../../../prometheus/src/routers';
```

**Importante**: O Apollo importa os tipos do Prometheus, garantindo:
- ✅ Autocomplete de métodos
- ✅ Validação de tipos em tempo de compilação
- ✅ Erros se a API mudar

### 4️⃣ Autenticação

#### Fluxo Completo

1. **Registro**:
```typescript
// Cria no Firebase + Backend
await register(email, password, name, phoneNumber);
```

2. **Login**:
```typescript
// Autentica no Firebase
// Sincroniza com backend
// Salva token no localStorage
await login(email, password);
```

3. **Requisições Automáticas**:
```typescript
// Todas as chamadas tRPC incluem o token
const farms = trpc.farm.getAll.useQuery();
```

### 5️⃣ Exemplos de Uso

#### Listar Fazendas
```tsx
function FarmsPage() {
  const { data: farms, isLoading } = trpc.farm.getAll.useQuery();

  if (isLoading) return <div>Carregando...</div>;

  return (
    <div>
      {farms?.map(farm => (
        <div key={farm.id}>{farm.name}</div>
      ))}
    </div>
  );
}
```

#### Criar Fazenda
```tsx
function CreateFarmForm() {
  const createFarm = trpc.farm.create.useMutation({
    onSuccess: () => {
      toast.success('Fazenda criada!');
    },
  });

  const handleSubmit = (data) => {
    createFarm.mutate({
      name: data.name,
      totalArea: data.totalArea,
      // ...
    });
  };
}
```

#### Dashboard com Dados Reais
```tsx
function DashboardPage() {
  const { data: expenses } = trpc.expense.getAll.useQuery();
  const { data: farms } = trpc.farm.getAll.useQuery();
  const { data: herds } = trpc.herd.getAll.useQuery();

  // Usa os dados para exibir estatísticas
}
```

### 6️⃣ Proteção de Rotas

Todas as rotas do dashboard são protegidas automaticamente:

```tsx
// src/routes/index.tsx
{
  element: <ProtectedRoute />,  // Verifica autenticação
  children: [
    {
      path: '/dashboard',
      element: <DashboardLayout />,
      // ...
    },
  ],
}
```

### 7️⃣ Estado Global (Zustand)

```tsx
// Acessar usuário logado
const { user, isAuthenticated } = useAuth();

// Fazer logout
const { logout } = useAuth();
await logout();
```

### 8️⃣ CORS no Backend

No Prometheus, o CORS já está configurado para aceitar requisições do frontend:

```typescript
// Em desenvolvimento: aceita de qualquer origem
NODE_ENV=development

// Em produção: apenas da Vercel
NODE_ENV=production
ALLOWED_ORIGINS=https://seu-app.vercel.app
```

### 9️⃣ Testing

#### Testar Sem Firebase (Desenvolvimento)
Use a API Key para pular autenticação:

```bash
# .env
VITE_API_KEY=your-secret-api-key-here
```

O tRPC client detecta automaticamente e usa `x-api-key` no header.

#### Testar Com Firebase
1. Configure o Firebase no console
2. Adicione as credenciais no `.env`
3. Registre um usuário via `auth.register`

### 🔟 Troubleshooting

#### Erro de CORS
- ✅ Certifique-se que o Prometheus está rodando
- ✅ Verifique `VITE_API_URL` no `.env`
- ✅ Em produção, adicione a URL do Apollo em `ALLOWED_ORIGINS`

#### Token Expirado
O token é renovado automaticamente pelo `AuthProvider`:
```typescript
// src/providers/AuthProvider.tsx
// Renova token quando o Firebase detecta expiração
```

#### Tipos Não Sincronizados
Se os tipos do backend mudarem:
```bash
cd prometheus
yarn build  # Recompila tipos

cd ../apollo
# Reinicie o dev server
```

### 📚 Recursos

- [tRPC Docs](https://trpc.io)
- [React Query Docs](https://tanstack.com/query)
- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [Zustand Docs](https://zustand-demo.pmnd.rs)
