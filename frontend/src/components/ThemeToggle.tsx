import React from 'react';
import { Tema } from '../utils/theme';

interface ThemeToggleProps {
  tema: Tema;
  onToggle: () => void;
  /** Muestra solo el icono (cabecera móvil y login) */
  compacto?: boolean;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ tema, onToggle, compacto = false }) => {
  const etiqueta = tema === 'dark' ? 'Modo claro' : 'Modo oscuro';

  return (
    <button
      type="button"
      className={`theme-toggle ${compacto ? 'compacto' : ''}`}
      onClick={onToggle}
      title={etiqueta}
      aria-label={`Cambiar a ${etiqueta.toLowerCase()}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {tema === 'dark' ? (
          <>
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>
          </>
        ) : (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>
        )}
      </svg>
      {!compacto && <span>{etiqueta}</span>}
    </button>
  );
};

export default ThemeToggle;
