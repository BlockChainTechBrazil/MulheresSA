import { useNavigate } from 'react-router-dom';

const investidoras = [
  { title: 'Identifique', text: 'Filtre por área (Saúde, Sustentabilidade, Tecnologia) e escolha projetos com lente de gênero.' },
  { title: 'Apoie', text: 'Aporte seguro a partir de valores pequenos, usando infraestrutura Blockchain.' },
  { title: 'Acumule', text: 'Receba tokens MUSA e ganhe poder de participação na comunidade.' },
  { title: 'Acompanhe', text: 'Veja o progresso do projeto em tempo real, direto no contrato.' },
];

const empreendedoras = [
  { title: 'Cadastre', text: 'Apresente sua inovação e defina a meta do seu projeto.' },
  { title: 'Conecte', text: 'Alcance uma comunidade de apoiadoras alinhada com a sua causa.' },
  { title: 'Execute', text: 'Receba os aportes e execute o projeto com transparência.' },
  { title: 'Comprove', text: 'Registre o retorno social e inspire a rede.' },
];

const JourneySection = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-white py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-bold text-brand-ink mb-2 text-center">
          Um ciclo desenhado para duas audiências complementares
        </h2>
        <p className="text-brand-ink/70 text-center mb-12">Comece sua jornada no B2Black.</p>

        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <h3 className="font-display text-xl font-bold text-brand-magenta mb-5">Para Apoiadoras</h3>
            <ol className="space-y-4">
              {investidoras.map((item, i) => (
                <li key={item.title} className="flex gap-3">
                  <span className="shrink-0 w-8 h-8 rounded-full bg-brand-paper-2 border border-brand-magenta/30 text-brand-magenta font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-brand-ink text-sm">{item.title}</p>
                    <p className="text-brand-ink/60 text-sm">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              onClick={() => navigate('/login')}
              className="mt-6 px-5 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-brand-magenta to-brand-magenta-dark hover:shadow-lg transition-all"
            >
              Quero apoiar
            </button>
          </div>

          <div>
            <h3 className="font-display text-xl font-bold text-brand-gold mb-5">Para Empreendedoras</h3>
            <ol className="space-y-4">
              {empreendedoras.map((item, i) => (
                <li key={item.title} className="flex gap-3">
                  <span className="shrink-0 w-8 h-8 rounded-full bg-brand-paper-2 border border-brand-gold/40 text-brand-gold font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-brand-ink text-sm">{item.title}</p>
                    <p className="text-brand-ink/60 text-sm">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              onClick={() => navigate('/login')}
              className="mt-6 px-5 py-2 rounded-full font-semibold text-brand-ink border-2 border-brand-gold hover:bg-brand-paper-2 transition-all"
            >
              Quero cadastrar meu projeto
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JourneySection;
