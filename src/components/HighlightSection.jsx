// Componente de seção destacada com imagem e texto alternados
export default function HighlightSection({ image, alt, title, text, reverse }) {
  return (
    <section className={`w-full py-16 ${reverse ? 'bg-brand-paper-2' : 'bg-white'}`}>
      <div className={`max-w-7xl mx-auto flex flex-col md:flex-row items-center ${reverse ? 'md:flex-row-reverse' : ''} px-4 gap-8`}>
        <div className="md:w-1/2 w-full flex justify-center">
          <img src={image} alt={alt} className="rounded-xl shadow-lg max-h-80 object-cover w-full md:w-auto" />
        </div>
        <div className="md:w-1/2 w-full mt-8 md:mt-0">
          <h3 className="font-display text-3xl font-bold mb-4 text-brand-ink">
            {title}
          </h3>
          <p className="text-lg text-brand-ink/70 leading-relaxed">{text}</p>
        </div>
      </div>
    </section>
  );
}
