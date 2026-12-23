// Aplica el tema antes de pintar la página, para evitar un destello del modo contrario.
// Es un archivo aparte porque la política de seguridad (CSP) no permite scripts en línea.
(function () {
  var tema = null;
  try {
    tema = localStorage.getItem('tema');
  } catch (e) {}
  if (tema !== 'light' && tema !== 'dark') {
    tema = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = tema;
})();
