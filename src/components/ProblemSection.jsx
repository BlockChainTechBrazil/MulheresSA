const ProblemSection = () => (
  <section className="bg-white py-16">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-full border-2 border-brand-magenta/30 bg-brand-paper-2 px-6 py-4 text-center mb-12">
        <p className="text-lg sm:text-xl font-semibold text-brand-ink">
          Inovações brilhantes de mulheres ficam no papel. Não por falta de mérito,
          mas porque o sistema não foi desenhado para elas.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="brand-card p-6">
          <h3 className="font-display text-lg font-bold text-brand-ink mb-2">Falha Sistêmica</h3>
          <p className="text-brand-ink/70">
            A lacuna de financiamento cria um ciclo constante de oportunidades e retornos
            perdidos no empreendedorismo feminino.
          </p>
        </div>
        <div className="brand-card p-6">
          <h3 className="font-display text-lg font-bold text-brand-ink mb-2">A Tese B2Black</h3>
          <p className="text-brand-ink/70">
            Nascemos para desmantelar essa ineficiência, transformando a exclusão histórica
            numa oportunidade real de investimento em negócios liderados por mulheres.
          </p>
        </div>
      </div>
    </div>
  </section>
);

export default ProblemSection;
