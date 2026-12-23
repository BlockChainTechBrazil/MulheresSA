# 🖤 B2Black — Contratos Inteligentes

## Visão Geral

A plataforma **B2Black** conecta investidoras a negócios liderados por mulheres (o
pitch fala em foco em negócios com no mínimo 80% de liderança feminina), usando
blockchain para dar rastreabilidade aos aportes e recompensar quem apoia com o fan
token **MUSA**. Este documento descreve **o que realmente existe e está testado no
repositório** — não uma arquitetura aspiracional.

## 🏗️ Contratos existentes

### 1. `contracts/B2Black.sol` — Contrato principal

ERC721 "B2Black NFT" (símbolo `B2B`; cada aporte gera um NFT de comprovante) +
`Ownable` + `ReentrancyGuard` + `Pausable`.

**Categorias de projeto** (`enum Category`): Saúde, Economia Criativa, Tecnologia,
Sustentabilidade, Educação, Comunidade — mesmo portfólio do pitch deck.

**Funcionalidades:**
- `createProject(...)`: qualquer carteira pode cadastrar um projeto (nome, descrição,
  categoria, meta e prazo). Sem fluxo de aprovação/verificação de organização nesta
  versão.
- `donate(id)`: recebe ETH, retém uma taxa de plataforma (`feeBps`, padrão 10%, teto
  de 20%) que vai direto para o `treasury`, credita o restante no saldo sacável do
  projeto, emite um NFT de comprovante para quem apoiou e minta tokens MUSA
  proporcionais ao valor bruto aportado.
- `withdraw(id, amount)`: só quem criou o projeto pode sacar, e só até o saldo líquido
  disponível (sem a taxa). Liberação livre a qualquer momento — **não** há modelo de
  meta mínima nem liberação por marcos nesta versão (o pitch descreve uma "Liberação
  Condicionada" por prova de progresso; isso é visão de produto, ainda não
  implementada em contrato).
- `vote(id)`: quem tem saldo mínimo de MUSA (`minVoteBalance`, padrão 50) pode votar
  uma vez por projeto — é o começo da "Governança MUSA" do pitch.
- `setProjectActive(id, bool)`, `pause()`/`unpause()`, `setFeeBps`, `setTreasury`,
  `setMinDonation`, `setTokensDivisor`, `setMinVoteBalance`: funções administrativas,
  restritas ao `owner()` do contrato (é essa carteira que a interface trata como
  "administradora" da plataforma).

### 2. `contracts/MusaToken.sol` — Fan token MUSA

ERC20 simples, **0 casas decimais** (o saldo é sempre um número inteiro, como no
pitch: "quanto mais você investe em mulheres, mais MUSA acumula"). Só o `minter` (o
endereço do `B2Black`, configurado no deploy) pode mintar.

Os selos de gamificação (Aliado Iniciante, Guardião da Mudança, Articulador de
Impacto, Líder de Impacto) são **calculados no frontend a partir do saldo**
(`src/abis/index.js`, `tierFromBalance`) — não existe mint de "selo"/NFT de
reconhecimento on-chain ainda, é só uma leitura de faixa.

## 🚫 O que ainda não existe (próxima fase)

O pitch descreve uma visão mais ampla — governança plena, NFTs "Phygital",
liberação condicionada por marcos, expansão internacional — que **não foi
construída** ainda, por decisão de escopo desta primeira versão:

- Registro/verificação de organizações antes de criar projeto (o pitch fala em
  filtrar negócios com "mínimo 80% de liderança feminina" — hoje isso é curadoria
  manual, não regra de contrato).
- Meta mínima obrigatória com reembolso automático se não for atingida.
- Liberação de fundos por marcos ("Prova de Progresso" → "Liberação Condicionada").
- NFTs de reconhecimento/"medalhas de honra" e integrações Phygital (ingressos,
  eventos) descritas na seção de gamificação do pitch.
- Auditoria de segurança externa (marcada no pitch como objetivo crítico do Beta
  Q1 2026, antes da abertura ao público amplo).
- Contratos upgradeable (proxy) e deploy coordenado automatizado.

## 🚀 Como compilar, testar e publicar (Hardhat)

```bash
npm run contracts:compile        # compila os contratos
npm run contracts:test           # roda a suíte de testes (contracts/test)
npm run contracts:deploy:sepolia # publica MusaToken + B2Black na Sepolia
npm run contracts:verify:sepolia -- <endereco> <args...>  # verifica no Etherscan
```

O deploy (`contracts/scripts/deploy.cjs`) publica o `MusaToken`, depois o `B2Black`
(recebendo o endereço do MusaToken e do treasury), configura o `B2Black` como
`minter` do MusaToken, e imprime os endereços prontos para colar no `.env` do
frontend (`VITE_B2BLACK_ADDRESS`, `VITE_MUSA_TOKEN_ADDRESS`).

Credenciais de deploy (RPC, chave privada, API key do Etherscan) ficam só no `.env`
local — nunca commitadas. Veja `.env.example`. Use sempre uma carteira nova, sem
fundos reais, para testnet.

## 🔒 Segurança já implementada

- `ReentrancyGuard` em `donate`/`withdraw`.
- `Pausable`: `pause()`/`unpause()` bloqueiam `createProject`/`donate` em emergência.
- Taxa de plataforma com teto (`MAX_FEE_BPS = 2000`, 20%) para o `owner` não poder
  configurar uma taxa abusiva.
- Contagem de "primeira doação" via `mapping` (O(1)), evita que projetos muito
  populares travem por gas.
- Limite de tamanho em nome/descrição do projeto (`MAX_TEXT_LENGTH = 200`).
- 22 testes automatizados cobrindo criação de projeto, doação (taxa, NFT, MUSA,
  contagem de doadores), saque, pausa, votação e controles administrativos
  (`contracts/test/`).

### Ainda não coberto (fora do escopo desta versão)

- Auditoria de segurança externa/profissional (o pitch já marca isso como
  pré-requisito antes do lançamento ao público amplo — vale priorizar antes de
  qualquer valor real entrar no contrato).
- Verificação de organizações/negócios antes da criação de projetos (spam é
  possível).
- Qualquer proteção de meta mínima/reembolso — o saque é livre por decisão de
  produto desta fase.
