import { Fragment } from 'react';

const rows = [
  {
    label: 'Avaliação de Risco',
    bancos: 'Modelos conservadores e vieses inconscientes',
    crowdfunding: 'Mais acessível, mas sem critério de mérito',
    b2black: 'Risco distribuído e meritocrático',
  },
  {
    label: 'Rastreabilidade do Fundo',
    bancos: 'Rastreado, mas burocrático e fechado',
    crowdfunding: 'Alta opacidade e risco informacional elevado',
    b2black: 'Garantias auditáveis via Blockchain',
  },
  {
    label: 'Poder da Comunidade',
    bancos: 'Nenhum poder de decisão',
    crowdfunding: 'Participação puramente financeira',
    b2black: 'Participação ativa via Governança (Token MUSA)',
  },
];

const ComparisonSection = () => (
  <section className="bg-brand-paper-2 py-16">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl font-bold text-brand-ink mb-2 text-center">
        O Paradoxo do Capital
      </h2>
      <p className="text-brand-ink/70 text-center mb-10">Muito recurso, conexões quebradas.</p>

      <div className="overflow-x-auto">
        <div className="min-w-[640px] grid grid-cols-4 gap-3">
          <div />
          <div className="text-sm font-semibold text-brand-ink/60 px-4 py-3">Bancos Tradicionais</div>
          <div className="text-sm font-semibold text-brand-ink/60 px-4 py-3">Crowdfunding Tradicional</div>
          <div className="text-sm font-bold text-white bg-gradient-to-r from-brand-magenta to-brand-gold rounded-t-xl px-4 py-3 text-center">
            O Modelo B2Black
          </div>

          {rows.map((row) => (
            <Fragment key={row.label}>
              <div className="bg-white rounded-lg px-4 py-4 font-semibold text-brand-ink text-sm flex items-center">
                {row.label}
              </div>
              <div className="bg-white rounded-lg px-4 py-4 text-sm text-brand-ink/70 flex items-center">
                {row.bancos}
              </div>
              <div className="bg-white rounded-lg px-4 py-4 text-sm text-brand-ink/70 flex items-center">
                {row.crowdfunding}
              </div>
              <div className="bg-white border-2 border-brand-magenta/30 rounded-lg px-4 py-4 text-sm text-brand-ink font-medium flex items-center gap-2">
                <svg className="w-4 h-4 text-brand-gold shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z" clipRule="evenodd" />
                </svg>
                {row.b2black}
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default ComparisonSection;
