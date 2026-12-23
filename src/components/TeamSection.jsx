const team = [
  {
    name: 'Flavia Ivar',
    role: 'Fundadora e CEO',
    bio: 'Empreendedora e doutoranda em tecnologia da informação e comunicação. Especialista em Gestão.',
  },
  {
    name: 'Juliana Ivar',
    role: 'Head de Operações',
    bio: 'Engenheira com 13 anos de experiência sólida e comprovada em gestão de projetos.',
  },
  {
    name: 'Mara Mattos',
    role: 'Head de Parcerias',
    bio: 'Comunicóloga com 9 anos de experiência em Gestão Social, Mediação de Conflitos e Mobilização comunitária.',
  },
];

const initials = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

const TeamSection = () => (
  <section className="bg-brand-paper-2 py-16">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl font-bold text-brand-ink mb-2 text-center">
        As arquitetas da nova economia feminina
      </h2>
      <p className="text-brand-ink/70 text-center mb-12">Quem constrói o B2Black.</p>

      <div className="grid sm:grid-cols-3 gap-6">
        {team.map((member) => (
          <div key={member.name} className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-brand-magenta to-brand-gold flex items-center justify-center text-white font-display font-bold text-xl mb-4">
              {initials(member.name)}
            </div>
            <h3 className="font-display font-bold text-brand-ink">{member.name}</h3>
            <p className="text-brand-magenta text-sm font-semibold mb-2">{member.role}</p>
            <p className="text-brand-ink/60 text-sm">{member.bio}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TeamSection;
