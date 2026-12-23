import { CATEGORY_NAMES } from '../abis';

const pillars = [
  {
    title: 'Investimento Seguro',
    text: 'Segurança e transparência via Blockchain. Rastreabilidade ponta a ponta a partir de valores pequenos.',
  },
  {
    title: 'Governança MUSA',
    text: 'O ativo digital que transforma apoiadoras em participantes com poder de decisão.',
  },
  {
    title: 'Comunidade Conectada',
    text: 'Mentoria, eventos exclusivos e gamificação fomentando o crescimento colaborativo.',
  },
];

const EcosystemSection = () => (
  <section className="bg-white py-16">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl font-bold text-brand-ink mb-2 text-center">
        O primeiro ecossistema colaborativo Web3 para inovação feminina
      </h2>
      <p className="text-brand-ink/70 text-center mb-12">Três pilares sustentam tudo o que construímos.</p>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {pillars.map((pillar) => (
          <div key={pillar.title} className="brand-card p-6">
            <h3 className="font-display text-lg font-bold text-brand-ink mb-2">{pillar.title}</h3>
            <p className="text-brand-ink/70 text-sm">{pillar.text}</p>
          </div>
        ))}
      </div>

      <p className="text-center text-sm font-semibold text-brand-ink/60 mb-4">Onde as mulheres estão desenhando o futuro</p>
      <div className="flex flex-wrap justify-center gap-3">
        {Object.values(CATEGORY_NAMES).map((name) => (
          <span
            key={name}
            className="px-4 py-2 rounded-full border border-brand-gold/40 bg-brand-paper-2 text-sm font-semibold text-brand-ink"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  </section>
);

export default EcosystemSection;
