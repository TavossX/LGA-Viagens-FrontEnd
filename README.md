# LGA Viagens — Painel Administrativo

Front-end React + TypeScript + Vite + Chakra UI para o painel de Staff.

## Requisitos

- Node.js 20+
- API .NET em execução em `http://localhost:5062`

## Configuração

Crie o arquivo `.env` a partir de `.env.example`:

```env
VITE_API_URL=http://localhost:5062/api/v1
```

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

O servidor de desenvolvimento usa a porta `5173` com `strictPort`.

## Acesso de desenvolvimento

- E-mail: `owner@lga-viagens.local`
- Senha: `Owner@123456`

O seed é executado pela API somente em ambiente `Development` e cria o usuário
`Owner` quando a tabela de usuários está vazia.
