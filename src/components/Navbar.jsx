import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BiHomeAlt, BiBookmark, BiHeart, BiPlus } from "react-icons/bi";
import ConnectWallet from './ConnectWallet';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="bg-white/95 backdrop-blur border-b border-brand-ink/10 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="font-display font-extrabold text-xl tracking-tight text-brand-ink">
              B2<span className="text-brand-magenta">BLACK</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-4">
            <ConnectWallet buttonStyle="px-4 py-2 text-sm" />
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-brand-ink hover:bg-brand-paper-2 focus:outline-none focus:ring-2 focus:ring-brand-magenta"
              aria-expanded="false"
            >
              <span className="sr-only">Abrir menu principal</span>
              {!isMenuOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 bg-brand-paper-2 flex justify-center">
            <ConnectWallet buttonStyle="px-4 py-2 text-sm" />
          </div>
        </div>
      )}

      {/* Navbar Mobile com Ícones - Visível apenas nas telas de Dashboard */}
      {(location.pathname === '/dashboard' || location.pathname === '/client-dashboard') && (
        <nav className="fixed bottom-0 left-0 w-full bg-brand-ink shadow-lg border-t border-white/10 md:hidden">
          <div className="flex justify-around items-center py-2">
            <button
              onClick={() => navigate('/')}
              className="flex flex-col items-center text-white/70 hover:text-white"
            >
              <BiHomeAlt size={24} />
              <span className="text-xs">Home</span>
            </button>
            {location.pathname === '/dashboard' && (
              <button
                onClick={() => navigate('/dashboard?new=1')}
                className="flex flex-col items-center text-white/70 hover:text-white"
              >
                <BiPlus size={24} />
                <span className="text-xs">Adicionar</span>
              </button>
            )}
            <button className="flex flex-col items-center text-white/70 hover:text-white">
              <BiHeart size={24} />
              <span className="text-xs">Apoiar</span>
            </button>
            <button className="flex flex-col items-center text-white/70 hover:text-white">
              <BiBookmark size={24} />
              <span className="text-xs">Favoritos</span>
            </button>
          </div>
        </nav>
      )}
    </nav>
  );
};

export default Navbar;
