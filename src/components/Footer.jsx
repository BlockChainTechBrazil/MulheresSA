import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-brand-ink text-white/70 text-center py-6">
      <p className="text-sm font-display font-semibold tracking-wide text-white">
        B2<span className="text-brand-magenta-light">BLACK</span>
      </p>
      <Link to="/transparencia" className="text-xs text-brand-gold-light hover:underline inline-block mt-2">
        Prestação de contas
      </Link>
      <p className="text-xs mt-2">© 2026 B2Black. Todos os direitos reservados.</p>
    </footer>
  );
};

export default Footer;
