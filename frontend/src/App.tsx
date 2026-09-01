import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import CalendarioPage from './components/CalendarioPage';
import KanbanPage from './components/KanbanPage';
import ClientesPage from './components/ClientesPage';
import UsuariosPage from './components/UsuariosPage';
import ReportesPage from './components/ReportesPage';
import PapeleraTab from './components/PapeleraTab';
import { api, Usuario, getEtiquetaRolPersonalizada } from './services/api';
import logo from './assets/logo.jpg';
import DashboardPage from './components/DashboardPage';


import { supabase } from './services/supabaseClient';

function App(): React.JSX.Element {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendario' | 'kanban' | 'clientes' | 'usuarios' | 'reportes' | 'papelera'>('calendario');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);

  const handleSelectTab = (tab: 'dashboard' | 'calendario' | 'kanban' | 'clientes' | 'usuarios' | 'reportes' | 'papelera') => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const verificarSesion = async () => {
    try {
      const { usuario: usrValido } = await api.getSesionValida();
      if (usrValido) {
        setUsuario(usrValido);
        if (usrValido.rol === 'EDITOR') {
          setActiveTab('kanban');
        } else if (usrValido.rol === 'ACOMPAÑANTE') {
          setActiveTab('calendario');
        } else {
          setActiveTab('dashboard');
        }
      } else {
        setUsuario(null);
      }
    } catch (err) {
      console.warn('Error al verificar sesión:', err);
      setUsuario(null);
    } finally {
      setCargandoSesion(false);
    }
  };

  useEffect(() => {
    verificarSesion();

    // Listener para eventos de Supabase Auth (refresco automático, cierre de sesión, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setUsuario(null);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      } else if (event === 'TOKEN_REFRESHED' && session) {
        localStorage.setItem('token', session.access_token);
      } else if (event === 'SIGNED_IN' && session) {
        localStorage.setItem('token', session.access_token);
        const perfil = await api.obtenerPerfilActual(session.user.id);
        if (perfil) {
          setUsuario(perfil);
          localStorage.setItem('usuario', JSON.stringify(perfil));
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLoginSuccess = () => {
    verificarSesion();
  };

  const handleLogout = async () => {
    await api.logout();
    setUsuario(null);
  };

  // Pantalla de carga mientras se valida la sesión real
  if (cargandoSesion) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100vw',
        height: '100vh',
        background: 'radial-gradient(circle at center, #100f24 0%, #050409 100%)',
        color: 'var(--neon-cyan)',
        fontFamily: 'Outfit, sans-serif'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid rgba(192, 132, 252, 0.2)',
          borderTop: '3px solid var(--neon-cyan)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          marginBottom: '16px'
        }} />
        <span style={{ fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: '700' }}>
          Verificando Acceso Seguro...
        </span>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Si no está autenticado, cargar pantalla de Login limpia
  if (!usuario) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      {/* Cabecera Móvil */}
      <header className="mobile-header">
        <button 
          className="mobile-menu-toggle" 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          title="Menú"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <div className="mobile-header-brand">
          <img src={logo} alt="Logo Gara" />
          <span>GARA DIGITAL</span>
        </div>
        <div style={{ width: '36px' }}></div> {/* Centrador óptico */}
      </header>

      {/* Overlay para cerrar sidebar en móviles */}
      {isMobileMenuOpen && (
        <div className="mobile-sidebar-overlay" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', padding: '20px 14px' }}>
          <img
            src={logo}
            alt="Logo Gara Digital"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              objectFit: 'cover',
              boxShadow: '0 0 10px rgba(192, 132, 252, 0.4)',
              flexShrink: 0
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span className="sidebar-title" style={{ fontSize: '13px', fontWeight: '800', lineHeight: '1.2' }}>GARA DIGITAL</span>
            <span className="sidebar-subtitle" style={{ fontSize: '8px', marginTop: '2px' }}>PLANIFICADOR</span>
          </div>
        </div>

        {/* Info del usuario logueado */}
        <div className="user-profile-badge" style={{
          position: 'relative',
          background: usuario.rol === 'ADMIN' ? 'rgba(216, 27, 96, 0.05)' : 'rgba(255, 255, 255, 0.02)',
          border: usuario.rol === 'ADMIN' 
            ? '1px solid rgba(236, 64, 122, 0.25)' 
            : '1px solid #352329',
          boxShadow: usuario.rol === 'ADMIN' 
            ? '0 0 15px rgba(236, 64, 122, 0.1)' 
            : 'none',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          margin: '10px 14px',
          borderRadius: '8px'
        }}>
          <div className="user-avatar" style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: usuario.rol === 'ADMIN' 
              ? 'linear-gradient(135deg, var(--neon-pink) 0%, var(--neon-cyan) 100%)' 
              : 'linear-gradient(135deg, #475569 0%, #1e293b 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '800',
            fontSize: '12px',
            color: '#ffffff',
            boxShadow: usuario.rol === 'ADMIN' 
              ? '0 0 10px rgba(236, 64, 122, 0.4)' 
              : 'none'
          }}>
            {usuario.nombre.substring(0, 2).toUpperCase()}
          </div>
          <div className="user-info" style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span className="user-name" style={{
              fontWeight: '700',
              fontSize: '12.5px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {usuario.nombre}
              {usuario.rol === 'ADMIN' && (
                <span title="Administrador" style={{ fontSize: '11px', display: 'inline-flex' }}>👑</span>
              )}
            </span>
            <span className="user-role" style={{
              color: usuario.rol === 'ADMIN' ? 'var(--neon-pink)' : 'var(--neon-cyan)',
              fontSize: '8.5px',
              fontWeight: '800',
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              marginTop: '3px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {usuario.rol === 'ADMIN' ? (
                <>
                  <span style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--neon-pink)',
                    display: 'inline-block',
                    boxShadow: '0 0 6px var(--neon-pink)'
                  }} />
                  Administrador
                </>
              ) : (
                <>
                  <span style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--neon-cyan)',
                    display: 'inline-block',
                    boxShadow: '0 0 6px var(--neon-cyan)'
                  }} />
                  {getEtiquetaRolPersonalizada(usuario)}
                </>
              )}
            </span>
          </div>
        </div>
        
        <nav className="sidebar-menu">
          {(usuario.rol === 'ADMIN' || usuario.rol === 'USER') && (
            <div
              className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleSelectTab('dashboard')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="9"></rect>
                <rect x="14" y="3" width="7" height="5"></rect>
                <rect x="14" y="12" width="7" height="9"></rect>
                <rect x="3" y="16" width="7" height="5"></rect>
              </svg>
              Tablero de Control
            </div>
          )}

          {(usuario.rol === 'ADMIN' || usuario.rol === 'USER' || usuario.rol === 'EDITOR' || usuario.rol === 'ACOMPAÑANTE') && (
            <div
              className={`sidebar-item ${activeTab === 'calendario' ? 'active' : ''}`}
              onClick={() => handleSelectTab('calendario')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              Calendario Publicaciones
            </div>
          )}

          {(usuario.rol === 'ADMIN' || usuario.rol === 'USER' || usuario.rol === 'EDITOR') && (
            <div
              className={`sidebar-item ${activeTab === 'kanban' ? 'active' : ''}`}
              onClick={() => handleSelectTab('kanban')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="9" y1="3" x2="9" y2="21"></line>
                <line x1="15" y1="3" x2="15" y2="21"></line>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
              </svg>
              Flujo de Publicaciones
            </div>
          )}
          
          {(usuario.rol === 'ADMIN' || usuario.rol === 'USER') && (
            <div
              className={`sidebar-item ${activeTab === 'clientes' ? 'active' : ''}`}
              onClick={() => handleSelectTab('clientes')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              Marcas / Clientes
            </div>
          )}

          {(usuario.rol === 'ADMIN' || usuario.rol === 'USER') && (
            <div
              className={`sidebar-item ${activeTab === 'reportes' ? 'active' : ''}`}
              onClick={() => handleSelectTab('reportes')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Reportes PDF
            </div>
          )}

          {/* Gestión de usuarios del equipo (Solo visible para ADMIN) */}
          {usuario.rol === 'ADMIN' && (
            <div
              className={`sidebar-item ${activeTab === 'usuarios' ? 'active' : ''}`}
              onClick={() => handleSelectTab('usuarios')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
              Administración de Equipo
              <span style={{
                marginLeft: 'auto',
                fontSize: '8px',
                fontWeight: '800',
                backgroundColor: 'rgba(236, 72, 153, 0.15)',
                color: 'var(--neon-pink)',
                border: '1px solid rgba(236, 72, 153, 0.3)',
                padding: '1px 5px',
                borderRadius: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Admin
              </span>
            </div>
          )}

          {/* Papelera de Recuperación (Solo visible para ADMIN) */}
          {usuario.rol === 'ADMIN' && (
            <div
              className={`sidebar-item ${activeTab === 'papelera' ? 'active' : ''}`}
              onClick={() => handleSelectTab('papelera')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
              Papelera General
              <span style={{
                marginLeft: 'auto',
                fontSize: '8px',
                fontWeight: '800',
                backgroundColor: 'rgba(236, 72, 153, 0.15)',
                color: 'var(--neon-pink)',
                border: '1px solid rgba(236, 72, 153, 0.3)',
                padding: '1px 5px',
                borderRadius: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Admin
              </span>
            </div>
          )}
        </nav>
        
        <div className="sidebar-footer" style={{ borderTop: '1px solid #3b232c', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
          <button onClick={handleLogout} className="btn-logout">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Cerrar Sesión
          </button>
          <span style={{ fontSize: '10px', color: '#8b6e79' }}>Escritorio v2.0.0</span>
        </div>
      </aside>

      {/* Main Content View */}
      <main className="main-content">
        {activeTab === 'dashboard' && <DashboardPage />}
        {activeTab === 'calendario' && <CalendarioPage />}
        {activeTab === 'kanban' && <KanbanPage />}
        {activeTab === 'clientes' && <ClientesPage />}
        {activeTab === 'usuarios' && usuario.rol === 'ADMIN' && <UsuariosPage />}
        {activeTab === 'reportes' && <ReportesPage />}
        {activeTab === 'papelera' && usuario.rol === 'ADMIN' && <PapeleraTab />}
      </main>

      {/* Barra de Navegación Inferior (Móviles) */}
      <nav className="mobile-bottom-nav">
        <button 
          type="button"
          className={`mobile-nav-item ${activeTab === 'calendario' ? 'active' : ''}`}
          onClick={() => handleSelectTab('calendario')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>Calendario</span>
        </button>

        {(usuario.rol === 'ADMIN' || usuario.rol === 'USER' || usuario.rol === 'EDITOR') && (
          <button 
            type="button"
            className={`mobile-nav-item ${activeTab === 'kanban' ? 'active' : ''}`}
            onClick={() => handleSelectTab('kanban')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="3" x2="9" y2="21"></line>
              <line x1="15" y1="3" x2="15" y2="21"></line>
            </svg>
            <span>Kanban</span>
          </button>
        )}

        {(usuario.rol === 'ADMIN' || usuario.rol === 'USER') && (
          <button 
            type="button"
            className={`mobile-nav-item ${activeTab === 'clientes' ? 'active' : ''}`}
            onClick={() => handleSelectTab('clientes')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
            </svg>
            <span>Marcas</span>
          </button>
        )}

        <button 
          type="button"
          className={`mobile-nav-item ${isMobileMoreOpen ? 'active' : ''}`}
          onClick={() => setIsMobileMoreOpen(!isMobileMoreOpen)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="1.5"></circle>
            <circle cx="19" cy="12" r="1.5"></circle>
            <circle cx="5" cy="12" r="1.5"></circle>
          </svg>
          <span>Más</span>
        </button>
      </nav>

      {/* Bottom Sheet de "Más Opciones" en Móviles */}
      {isMobileMoreOpen && (
        <div className="mobile-more-backdrop" onClick={() => setIsMobileMoreOpen(false)}>
          <div className="mobile-more-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-more-header">
              <div className="mobile-more-drag-handle"></div>
              <h3>Opciones Generales</h3>
            </div>
            
            <div className="mobile-more-menu">
              {(usuario.rol === 'ADMIN' || usuario.rol === 'USER') && (
                <div 
                  className={`mobile-more-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => { handleSelectTab('dashboard'); setIsMobileMoreOpen(false); }}
                >
                  📊 Tablero de Control
                </div>
              )}

              {(usuario.rol === 'ADMIN' || usuario.rol === 'USER') && (
                <div 
                  className={`mobile-more-item ${activeTab === 'reportes' ? 'active' : ''}`}
                  onClick={() => { handleSelectTab('reportes'); setIsMobileMoreOpen(false); }}
                >
                  📄 Reportes e Impresión PDF
                </div>
              )}

              {usuario.rol === 'ADMIN' && (
                <div 
                  className={`mobile-more-item ${activeTab === 'usuarios' ? 'active' : ''}`}
                  onClick={() => { handleSelectTab('usuarios'); setIsMobileMoreOpen(false); }}
                >
                  👥 Administración de Equipo
                </div>
              )}

              {usuario.rol === 'ADMIN' && (
                <div 
                  className={`mobile-more-item ${activeTab === 'papelera' ? 'active' : ''}`}
                  onClick={() => { handleSelectTab('papelera'); setIsMobileMoreOpen(false); }}
                >
                  🗑️ Papelera de Reciclaje
                </div>
              )}

              <div className="mobile-more-divider"></div>
              
              <div className="mobile-more-profile">
                <div className="user-avatar" style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--neon-pink) 0%, var(--neon-cyan) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: '800'
                }}>
                  {usuario.nombre.substring(0, 2).toUpperCase()}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#ffffff' }}>{usuario.nombre}</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{getEtiquetaRolPersonalizada(usuario)}</span>
                </div>
              </div>

              <button onClick={() => { handleLogout(); setIsMobileMoreOpen(false); }} className="mobile-more-logout-btn">
                🚪 Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
