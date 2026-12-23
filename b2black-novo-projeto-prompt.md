# B2Black — Brief para construção do projeto do zero

> Documento de referência técnica/produto, compilado a partir da reunião com a Flávia em 04/08/2026.
> Serve como prompt-base pra iniciar um projeto novo do zero (não é continuação do repositório atual `MulheresSA`).
> Contém decisões já fechadas e itens ainda em aberto — marcados explicitamente como `[EM ABERTO]`.

## 1. Nomenclatura (importante — mudou)

- **Plataforma:** `B2Black` — é o nome do produto/crowdfunding em si.
- **Token:** `MulheresSA` (símbolo `MSA`) — deixou de ser o nome da plataforma e passou a ser o nome do token de recompensa/governança.
- O contrato principal, o repositório, o pacote npm, os títulos de página etc. devem usar `B2Black` como identidade primária. `MulheresSA`/`MSA` só aparece no contexto do token.

## 2. O que é o produto

Plataforma de **crowdfunding** (não "doação") pra financiar projetos liderados por mulheres, com transparência via blockchain. Referência de mercado / concorrente direto: [catarse.com.br](https://www.catarse.com.br/).

Terminologia obrigatória em toda a interface e contratos:
- "Doação" → **"Apoio"**
- "Doador" → **"Apoiador"**
- "Doar" → **"Apoiar"**

## 3. Quem pode criar um projeto

- **Cadastro aberto**: qualquer pessoa física (CPF) ou jurídica (CNPJ) pode criar um projeto. **Não existe mais verificação de ONG** nem aprovação manual como pré-requisito — isso foi removido do escopo em relação à ideia original.
- `[EM ABERTO]` Validação de CPF: pesquisar a melhor abordagem. Duas opções:
  - Validação matemática do dígito verificador (grátis, mas não confirma identidade real — só formato válido).
  - Consulta via API paga de terceiros (Serpro, Big Data Corp, etc.) pra confirmar que o CPF existe/está regular — tem custo por consulta.
  - Definir o nível de rigor aceitável antes de implementar.

## 4. Ciclo de vida de um projeto

- Criação com nome, descrição, categoria, meta de arrecadação e prazo (igual ao modelo atual).
- **Sistema de metas/fases**: o projeto pode ser dividido em etapas. Quem criou o projeto precisa comprovar o progresso de cada etapa com fotos/documentos antes que a próxima parcela dos recursos seja liberada.
  - `[EM ABERTO]` Quem aprova a comprovação de cada etapa — liberação automática ao subir a evidência, ou aprovação manual de um admin/curador antes de liberar o valor?
- `[EM ABERTO]` **O que acontece se a meta não for atingida no prazo**: reembolso automático pra quem apoiou, prorrogação de prazo, ou o valor arrecadado fica com o projeto mesmo abaixo da meta? Precisa ser decidido antes de escrever o contrato — isso é uma regra de negócio, não só técnica.

## 5. Token MUSA (MulheresSA)

Token de recompensa e engajamento — separado do certificado de apoio (NFT que já existe hoje, emitido a cada apoio individual como comprovante).

**Como funciona:**
- Quem apoia acumula MSA e sobe de nível (Bronze / Silver / Gold / Diamond) conforme volume/frequência de apoios.
- Benefícios por nível: desconto com parceiros da plataforma, acesso a eventos voltados ao público feminino.
- Quem possui MSA participa de **votações da comunidade** — ex: qual projeto ganha destaque na plataforma.

**Decisão técnica recomendada** (a validar): implementar o MSA como um token **ERC20 com extensão de voto** (`ERC20Votes`, padrão OpenZeppelin), mintado proporcionalmente ao valor apoiado. O certificado de apoio continua sendo um NFT (ERC721) separado, um por apoio. O nível (tier) é calculado a partir do saldo acumulado de MSA, não precisa de um contrato à parte. Isso evita duplicar lógica entre "token de recompensa" e "token de governança" — são a mesma coisa.
- `[EM ABERTO]` Mecânica exata de votação: peso de voto = saldo de MSA (1 token = 1 voto) é o padrão mais simples, mas pode incentivar concentração de poder em quem apoiou muito. Considerar teto de voto por carteira ou modelo quadrático se isso for uma preocupação real.

## 6. Taxa da plataforma (uso interno — não é o texto pro cliente)

- **5%** sobre valor apoiado em projetos.
- **10%** sobre patrocínio e venda/emissão de tokens.
- A taxa é **descontada no momento do saque** feito pelo dono do projeto — não no momento do apoio (ou seja, o "arrecadado" exibido reflete 100% do valor apoiado; o desconto acontece só quando o dinheiro sai da plataforma).
- A carteira que recebe essa taxa é controlada por mim (Alex) — é dali que saem os custos de operação e fica o restante como parte da parceria.
- `[EM ABERTO]` Esses percentuais ainda estão em análise, não estão fechados com a Flávia — tratar como valor de trabalho, configurável no contrato (não hard-coded imutável), até fechar o número definitivo.

## 7. Patrocínio / publicidade

- Ideia: espaço de banner/propaganda na plataforma pra empresas parceiras patrocinarem, gerando receita adicional (a tal taxa de 10% mencionada acima incide sobre isso).
- `[EM ABERTO]` Formato, posicionamento na interface, forma de contratação e preço — nada disso está desenhado ainda. Não implementar até haver uma definição melhor; por enquanto só deixar o modelo de dados/contrato preparado pra não travar isso depois.

## 8. Blockchain

- **Rede**: Base (Layer 2 sobre Ethereum) — já decidido, não reabrir essa discussão.
- **Moeda de apoio**: nativa (ETH) confirmado; considerar suportar stablecoin (USDC) também, pra reduzir a percepção de volatilidade pra quem apoia.
- **NFT de certificado**: ERC721, um por apoio (já existe um modelo funcional pra isso, reaproveitar a lógica).
- **Segurança mínima obrigatória antes de qualquer mainnet**: `ReentrancyGuard`, `Pausable` (pausa de emergência), controle de acesso robusto na área administrativa, testes automatizados de cada regra do contrato.

## 9. Infraestrutura

- Hospedagem do frontend: **Firebase** (plano gratuito cobre o início).
- `[EM ABERTO — ação]` Pesquisar o programa **AWS Activate** (créditos AWS pra startups) como alternativa ou complemento — pode valer a pena pro Centelha, já que aceleradoras costumas ter parceria com provedores cloud pra dar crédito gratuito. Comparar com o custo/benefício de continuar 100% no Firebase.
- Provedor de RPC pra leitura da blockchain: Alchemy, Infura, ou nó público da Base.

## 10. Fora de escopo pra essa fase (não implementar agora)

- Definição fina de patrocínio (seção 7).
- Percentual definitivo da taxa (seção 6) — usar valor configurável, não travar.
- Questões tributárias/fiscais de como a plataforma declara essa receita — vai ser tratado depois, com contador/jurídico.
- Custos de infraestrutura em detalhe — não é bloqueador de arquitetura agora.

## 11. Stack sugerida (mantendo o que já funcionou no protótipo anterior)

- Frontend: React + Vite, ethers.js pra integração com carteira/contrato.
- Contratos: Solidity 0.8.x, OpenZeppelin (ERC721, ERC20Votes, Ownable/AccessControl, ReentrancyGuard, Pausable).
- Rede: Base (testnet primeiro — Base Sepolia — depois mainnet).
- Hospedagem: Firebase Hosting (ou AWS, a definir conforme item 9).
