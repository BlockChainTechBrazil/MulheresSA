const steps = [
  {
    step: '1',
    title: 'Alocação',
    text: 'Capital investido via Blockchain na rede Ethereum.',
  },
  {
    step: '2',
    title: 'Custódia Automática',
    text: 'Fundos retidos de forma transparente no smart contract, com taxa de plataforma clara desde a primeira transação.',
  },
  {
    step: '3',
    title: 'Prova de Progresso',
    text: 'O projeto acompanha a meta estipulada com dados públicos e auditáveis.',
  },
  {
    step: '4',
    title: 'Recompensa em MUSA',
    text: 'Emissão automática do Token MUSA para quem apoiou, sem intervenção manual.',
  },
];

const TrustSection = () => (
  <section className="bg-brand-ink py-16">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl font-bold text-white mb-2 text-center">
        Engenharia da Confiança
      </h2>
      <p className="text-white/60 text-center mb-12">Redução de intermediários questionáveis.</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((item) => (
          <div key={item.step} className="rounded-2xl border border-brand-gold/30 bg-white/5 p-6">
            <span className="font-display text-3xl font-extrabold text-brand-magenta-light">{item.step}</span>
            <h3 className="font-display text-base font-bold text-white mt-3 mb-2">{item.title}</h3>
            <p className="text-white/60 text-sm">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustSection;
