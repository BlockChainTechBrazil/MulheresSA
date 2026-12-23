// ABIs compilados a partir de contracts/B2Black.sol e contracts/MusaToken.sol
// (gerados por `npm run contracts:compile`, copiados via script de deploy).
import B2BlackAbiJson from "./B2Black.json";
import MusaTokenAbiJson from "./MusaToken.json";

export const B2BLACK_ABI = B2BlackAbiJson;
export const MUSA_TOKEN_ABI = MusaTokenAbiJson;

// Endereços da rede de testes (Sepolia). Configurados via .env
// (VITE_B2BLACK_ADDRESS / VITE_MUSA_TOKEN_ADDRESS), preenchidos
// automaticamente pelo script contracts/scripts/deploy.cjs após o deploy.
export const B2BLACK_ADDRESS = import.meta.env.VITE_B2BLACK_ADDRESS || "";
export const MUSA_TOKEN_ADDRESS = import.meta.env.VITE_MUSA_TOKEN_ADDRESS || "";

export const TARGET_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 11155111); // Sepolia

// Categorias do portfólio B2Black
export const CATEGORIES = {
  0: 'SAU', // Saúde
  1: 'ECR', // Economia Criativa
  2: 'TEC', // Tecnologia
  3: 'SUS', // Sustentabilidade
  4: 'EDU', // Educação
  5: 'COM', // Comunidade
};

export const CATEGORY_NAMES = {
  0: 'Saúde',
  1: 'Economia Criativa',
  2: 'Tecnologia',
  3: 'Sustentabilidade',
  4: 'Educação',
  5: 'Comunidade',
};

export const CATEGORY_EXAMPLES = {
  0: 'Ex: Saúde Reprodutiva Rural',
  1: 'Ex: Moda Sustentável',
  2: 'Ex: App Educação Tech',
  3: 'Ex: Cooperativa de Artesanato',
  4: 'Ex: Educação em Tecnologia',
  5: 'Ex: Projetos de Resiliência Social',
};

// Níveis de badge do Fan Token MUSA, calculados puramente a partir do saldo
// (não existe "mint de selo" on-chain — é só uma leitura de faixa).
export const MUSA_TIERS = [
  { id: "aliado", min: 1, max: 99, label: "Aliado Iniciante" },
  { id: "guardiao", min: 100, max: 499, label: "Guardião da Mudança" },
  { id: "articulador", min: 500, max: 999, label: "Articulador de Impacto" },
  { id: "lider", min: 1000, max: Infinity, label: "Líder de Impacto" },
];

export function tierFromBalance(balance) {
  const value = Number(balance);
  if (!value || value <= 0) return null;
  return MUSA_TIERS.find((tier) => value >= tier.min && value <= tier.max) || MUSA_TIERS[MUSA_TIERS.length - 1];
}
