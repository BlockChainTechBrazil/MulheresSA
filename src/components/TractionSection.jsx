const awards = [
  {
    title: 'Aurora Tech Award (2023)',
    text: 'Eleita entre as 100 Startups Mais Promissoras fundadas por mulheres no mundo.',
  },
  {
    title: 'BRICS Women’s Startups Contest (2024)',
    text: 'Finalista destacada entre mais de 1000 candidaturas de 30 países.',
  },
];

const TractionSection = () => (
  <section className="bg-white py-16">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl font-bold text-brand-ink mb-10 text-center">
        Tração inicial e reconhecimento global
      </h2>
      <div className="grid sm:grid-cols-2 gap-6">
        {awards.map((award) => (
          <div key={award.title} className="brand-card p-6 flex gap-4 items-start">
            <span className="shrink-0 w-11 h-11 rounded-full bg-gradient-to-br from-brand-magenta to-brand-gold flex items-center justify-center text-white">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.958a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.363 1.118l1.287 3.957c.3.922-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.783.57-1.838-.196-1.539-1.118l1.287-3.957a1 1 0 00-.363-1.118L2.062 9.385c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.286-3.958z" />
              </svg>
            </span>
            <div>
              <h3 className="font-display font-bold text-brand-ink">{award.title}</h3>
              <p className="text-brand-ink/70 text-sm mt-1">{award.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TractionSection;
