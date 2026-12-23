import { useNavigate } from 'react-router-dom';

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-grid-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative z-10">
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-brand-ink mb-6">
            B2<span className="text-brand-magenta">BLACK</span>
          </h1>
          <p className="text-2xl sm:text-3xl font-semibold text-brand-ink mb-4 leading-snug">
            A revolução descentralizada do financiamento para a inovação feminina.
          </p>
          <p className="text-lg text-brand-ink/70 mb-8 max-w-lg">
            Unindo propósito e rentabilidade através da Web3. Identifique negócios liderados
            por mulheres e apoie com rastreabilidade total, ponta a ponta.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-brand-magenta to-brand-magenta-dark shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              Quero apoiar um projeto
            </button>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-gold/40 bg-white text-sm font-semibold text-brand-ink">
              <span className="w-2 h-2 rounded-full bg-brand-gold" />
              MUSA FAN TOKEN
            </span>
          </div>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="absolute w-72 h-72 rounded-full bg-brand-magenta/10 blur-3xl" />
          <div className="relative w-64 h-64 sm:w-80 sm:h-80">
            <div className="absolute inset-0 rounded-[2.5rem] border-2 border-brand-gold/50 rotate-6" />
            <div className="absolute inset-0 rounded-[2.5rem] border-2 border-brand-magenta/60 -rotate-6" />
            <div className="absolute inset-6 rounded-3xl bg-gradient-to-br from-brand-magenta via-brand-magenta-light to-brand-gold opacity-90 flex items-center justify-center shadow-2xl">
              <span className="font-display text-white font-extrabold text-2xl tracking-wide text-center px-4">
                Web3 para inovação feminina
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
