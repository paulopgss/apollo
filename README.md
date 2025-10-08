# Apollo - Frontend Pasto Digital

Frontend da aplicação Pasto Digital construído com React, Vite, TypeScript e TailwindCSS.

## Tecnologias

- **React 18** - Biblioteca UI
- **Vite** - Build tool e dev server
- **TypeScript** - Type safety
- **React Router** - Roteamento
- **TailwindCSS** - Estilização
- **shadcn/ui** - Componentes UI
- **Radix UI** - Componentes primitivos
- **React Query** - Data fetching
- **tRPC** - Type-safe API client
- **Firebase** - Autenticação
- **Zustand** - State management
- **Zod** - Schema validation
- **Sonner** - Toast notifications
- **Yarn 4** - Package manager

## Setup

1. Instale as dependências:
```bash
yarn install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:
- `VITE_API_URL` - URL da API Prometheus
- Firebase config (API Key, Project ID, etc)

3. Inicie o servidor de desenvolvimento:
```bash
yarn dev
```

## Scripts

- `yarn dev` - Inicia servidor de desenvolvimento
- `yarn build` - Build para produção
- `yarn preview` - Preview do build
- `yarn lint` - Executa ESLint

## Estrutura

```
apollo/
├── src/
│   ├── components/      # Componentes reutilizáveis
│   │   └── ui/         # Componentes shadcn/ui
│   ├── layouts/        # Layouts (Auth, Dashboard)
│   ├── pages/          # Páginas da aplicação
│   ├── routes/         # Configuração de rotas
│   ├── lib/            # Utilitários e helpers
│   ├── services/       # Serviços (API, Auth)
│   ├── hooks/          # Custom hooks
│   └── types/          # TypeScript types
├── public/             # Assets estáticos
└── package.json
```

## Rotas

- `/login` - Página de login
- `/dashboard` - Dashboard principal
- `/dashboard/farms` - Gerenciamento de fazendas
- `/dashboard/admin` - Painel administrativo

## Próximos Passos

- [ ] Integrar Firebase Authentication
- [ ] Configurar tRPC client
- [ ] Adicionar componentes Magic UI
- [ ] Implementar gráficos com Recharts
- [ ] Adicionar formulários de CRUD
- [ ] Implementar proteção de rotas
- [ ] Adicionar theme switcher (dark mode)
