# Financio

Controle financeiro pessoal com contas multi-moeda (BRL, USD, EUR), orçamentos, metas, lembretes de contas, relatórios em PDF/CSV e um consultor financeiro com IA.

**Demo ao vivo:** https://itsbravos.github.io/Financio/

## Funcionalidades

- Login com Google ou e-mail/senha, dados isolados por usuário
- Contas correntes, poupança e cartão de crédito, em BRL, USD ou EUR
- Transações com parcelamento e recorrência
- Orçamentos por categoria e acompanhamento mensal
- Metas de economia com histórico de aportes
- Lembretes de contas a pagar/receber
- Relatórios com exportação em PDF e CSV
- Consultor financeiro com IA (Gemini) e leitura automática de recibos por foto

## Stack

- React 19 + TypeScript + Vite + Tailwind CSS
- Firebase Authentication + Firestore (persistência em nuvem, plano gratuito)
- Express + Google Gemini API (endpoints de IA)

## Rodando localmente

**Pré-requisitos:** Node.js 20+

```bash
npm install
cp .env.example .env.local   # preencha GEMINI_API_KEY
npm run dev
```

O app sobe em `http://localhost:3000`.

### Configurando o Firebase

O projeto já vem com a config do Firebase em `firebase-applet-config.json` (chave pública, sem risco de expor — a proteção real são as regras do Firestore em `firestore.rules`). Para usar seu próprio projeto Firebase:

1. Habilite os provedores **Google** e **E-mail/senha** em Authentication → Sign-in method
2. Adicione os domínios de onde o app vai rodar (`localhost`, seu domínio de produção) em Authentication → Settings → Authorized domains
3. Publique as regras de `firestore.rules` no seu projeto

## Deploy

- **Frontend:** publicado automaticamente no GitHub Pages via GitHub Actions (`.github/workflows/deploy-pages.yml`) a cada push em `main`
- **Backend de IA:** hospedado separadamente (ex: Render, free tier) e referenciado pela variável de ambiente `VITE_API_BASE_URL` no build do GitHub Actions, já que o GitHub Pages só serve arquivos estáticos

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.
