export type Tema = 'light' | 'dark';

const COLOR_BARRA: Record<Tema, string> = { light: '#ffffff', dark: '#1c2027' };

/** El tema inicial lo decide public/theme-init.js antes de cargar React. */
export const getTemaActual = (): Tema =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

export const aplicarTema = (tema: Tema): void => {
  document.documentElement.dataset.theme = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLOR_BARRA[tema]);
};

export const guardarTema = (tema: Tema): void => {
  try {
    localStorage.setItem('tema', tema);
  } catch {
    // Sin almacenamiento disponible, el tema dura solo esta visita
  }
};
