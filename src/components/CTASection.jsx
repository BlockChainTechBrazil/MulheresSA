import { useNavigate } from 'react-router-dom';

const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-grid-paper py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-ink mb-4">
          Você está pronta para liderar essa revolução?
        </h2>
        <p className="text-brand-ink/70 mb-8">
          Financiamos negócios liderados por mulheres. Construímos economia com tecnologia
          Blockchain. Juntas, somos MUSA.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-brand-magenta to-brand-magenta-dark shadow-lg hover:shadow-xl hover:scale-105 transition-all"
          >
            Entrar na plataforma
          </button>
          <a
            href="mailto:flaviaivar@gmail.com"
            className="px-6 py-3 rounded-full font-semibold text-brand-ink border-2 border-brand-gold hover:bg-brand-paper-2 transition-all"
          >
            Falar com a equipe
          </a>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
