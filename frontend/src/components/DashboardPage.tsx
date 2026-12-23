import React, { useState, useEffect } from 'react';
import { api, Publicacion, Cliente, TipoContenido, getFormatosDisponiblesParaUsuario } from '../services/api';
import { parseLocalDate, compareCalendarDates } from '../utils/dateUtils';

const DashboardPage: React.FC = () => {
  const usrActual = api.getUsuarioActual();
  const formatosDisponibles = getFormatosDisponiblesParaUsuario(usrActual);

  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [formatoFiltrado, setFormatoFiltrado] = useState<TipoContenido | 'TODOS'>('TODOS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [pubList, clientList] = await Promise.all([
          api.getPublicaciones(),
          api.getClientes()
        ]);
        setPublicaciones(pubList);
        setClientes(clientList);
      } catch (err: any) {
        console.error('Error al cargar datos del Dashboard:', err);
        setError('No se pudieron cargar las analíticas de la plataforma.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading-container" style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '80vh',
        color: 'var(--accent)',
        fontFamily: 'Outfit, sans-serif'
      }}>
        <div className="loading-spinner" style={{
          width: '50px',
          height: '50px',
          border: '3px solid var(--border-strong)',
          borderTop: '3px solid var(--accent)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '16px',
          boxShadow: 'none'
        }}></div>
        <p style={{ letterSpacing: '1px', textTransform: 'uppercase', fontSize: '12px', fontWeight: '800' }}>Iniciando Enlace de Telemetría...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error-container" style={{
        padding: '40px',
        textAlign: 'center',
        color: 'var(--danger)',
        border: '1px dashed var(--border-strong)',
        borderRadius: '12px',
        margin: '40px',
        backgroundColor: 'rgb(var(--accent-rgb) / 0.02)'
      }}>
        <h2>⚠️ Error de Telemetría</h2>
        <p>{error}</p>
      </div>
    );
  }

  // 1. Filtrado y Cálculos de Estados
  const publicacionesFiltradas = publicaciones.filter(p => {
    if (formatoFiltrado !== 'TODOS' && p.tipoContenido !== formatoFiltrado) return false;
    return true;
  });

  const total = publicacionesFiltradas.length;
  const porGrabar = publicacionesFiltradas.filter(p => p.estado === 'POR_GRABAR').length;
  const edicion = publicacionesFiltradas.filter(p => p.estado === 'EDICION').length;
  const terminado = publicacionesFiltradas.filter(p => p.estado === 'TERMINADO').length;
  const publicado = publicacionesFiltradas.filter(p => p.estado === 'PUBLICADO').length;

  // Porcentajes de avance
  const pctCompletado = total > 0 ? Math.round(((terminado + publicado) / total) * 100) : 0;

  // 2. Distribución por Plataforma
  const plataformasMap: Record<string, { label: string; count: number; color: string; bg: string }> = {
    TIKTOK: { label: 'TikTok', count: 0, color: 'var(--pl-tiktok)', bg: 'rgb(var(--pl-tiktok-rgb) / 0.14)' },
    INSTAGRAM: { label: 'Instagram', count: 0, color: 'var(--pl-instagram)', bg: 'rgb(var(--pl-instagram-rgb) / 0.14)' },
    YOUTUBE: { label: 'YouTube Shorts', count: 0, color: 'var(--danger)', bg: 'rgb(var(--danger-rgb) / 0.14)' },
    FACEBOOK: { label: 'Facebook', count: 0, color: 'var(--fmt-carrusel)', bg: 'rgb(var(--fmt-carrusel-rgb) / 0.14)' },
    OTRO: { label: 'Otros/Web', count: 0, color: 'var(--text-secondary)', bg: 'var(--surface-hover)' }
  };

  publicacionesFiltradas.forEach(p => {
    const plat = p.plataforma || 'OTRO';
    if (plataformasMap[plat]) {
      plataformasMap[plat].count++;
    } else {
      plataformasMap['OTRO'].count++;
    }
  });

  // 2.1 Distribución por Tipo de Contenido / Formato
  const formatosMap: Record<string, { label: string; count: number; color: string; icon: string }> = {
    REEL: { label: 'Reels (Vertical)', count: 0, color: 'var(--fmt-reel)', icon: '🎬' },
    VIDEO: { label: 'Videos Largos', count: 0, color: 'var(--fmt-video)', icon: '📹' },
    FLYER: { label: 'Flyers / Posts', count: 0, color: 'var(--fmt-flyer)', icon: '🖼️' },
    CARRUSEL: { label: 'Carruseles', count: 0, color: 'var(--fmt-carrusel)', icon: '📚' },
    PAGINA_WEB: { label: 'Páginas Web', count: 0, color: 'var(--fmt-web)', icon: '🌐' }
  };

  publicacionesFiltradas.forEach(p => {
    const f = p.tipoContenido || 'REEL';
    if (formatosMap[f]) {
      formatosMap[f].count++;
    }
  });

  // 3. Distribución por Cliente (Top Marcas)
  const marcasStats = clientes.map(c => {
    const postsMarca = publicacionesFiltradas.filter(p => p.clienteId === c.id);
    const postsPendientes = postsMarca.filter(p => p.estado !== 'PUBLICADO').length;
    return {
      nombre: c.nombre,
      total: postsMarca.length,
      pendientes: postsPendientes
    };
  }).filter(m => m.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5); // Top 5 marcas

  // 4. Próximas entregas (Próximos 7 días)
  const ahora = new Date();
  ahora.setHours(0, 0, 0, 0);
  const limite = new Date(ahora);
  limite.setDate(limite.getDate() + 7);
  limite.setHours(23, 59, 59, 999);

  const proximasEntregas = publicacionesFiltradas
    .filter(p => {
      if (p.estado === 'PUBLICADO' || !p.fechaEntrega) return false;
      const fEntrega = parseLocalDate(p.fechaEntrega);
      return fEntrega >= ahora && fEntrega <= limite;
    })
    .sort((a, b) => compareCalendarDates(a.fechaEntrega, b.fechaEntrega))
    .slice(0, 5);

  return (
    <div className="dashboard-wrapper" style={{
      padding: '30px',
      height: '100%',
      overflowY: 'auto',
      boxSizing: 'border-box',
      backgroundColor: 'var(--surface-base)',
      fontFamily: 'Outfit, sans-serif',
      color: 'var(--text-secondary)'
    }}>
      {/* Encabezado */}
      <div className="dashboard-header" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '26px',
        borderBottom: '1px solid var(--border-strong)',
        paddingBottom: '16px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{
            margin: 0,
            fontSize: '26px',
            fontWeight: '800',
            background: 'var(--text-primary)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.5px'
          }}>
            Panel de Control General
          </h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
            Monitoreo en tiempo real de la producción de contenido de Gara Digital.
          </p>
        </div>

        {/* Acciones de Encabezado y Telemetría */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Filtro por Formato / Rol Asignado */}
          <div className="filter-select" style={{ minWidth: '180px' }}>
            <select
              value={formatoFiltrado}
              onChange={(e) => setFormatoFiltrado(e.target.value as any)}
              title="Filtrar por tipo de contenido asignado"
            >
              {formatosDisponibles.length > 1 && (
                <option value="TODOS">
                  {usrActual?.rol === 'ADMIN' ? 'Todos los formatos' : `Todos mis formatos (${formatosDisponibles.map(f => f.label.split(' ')[0]).join(', ')})`}
                </option>
              )}
              {formatosDisponibles.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.icon} {f.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgb(var(--accent-rgb) / 0.05)',
            border: '1px solid var(--border-strong)',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '11px',
            fontWeight: '700',
            color: 'var(--accent)',
            textTransform: 'uppercase',
            letterSpacing: '0.8px'
          }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent)',
              boxShadow: 'var(--shadow-md)',
              animation: 'pulse 1.5s infinite'
            }} />
            Enlace Estable
          </div>
        </div>
      </div>

      {/* Grid de Tarjetas de Métricas */}
      <div className="metrics-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {/* Total Planificado */}
        <div className="metric-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '20px',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s ease'
        }}>
          <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.5px' }}>Planificados</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '8px', fontFamily: 'inherit' }}>{total}</div>
          <div style={{ fontSize: '11px', color: 'var(--accent)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>📊 Total según filtro actual</span>
          </div>
          <div style={{ position: 'absolute', right: '-10px', bottom: '-15px', fontSize: '70px', opacity: 0.03, fontWeight: '800' }}>Σ</div>
        </div>

        {/* Pendientes */}
        <div className="metric-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '4px solid var(--st-pendiente)',
          borderRadius: '12px',
          padding: '20px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.5px' }}>Pendientes</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '8px', fontFamily: 'inherit' }}>{porGrabar}</div>
          <div style={{ fontSize: '11px', color: 'var(--st-pendiente)', marginTop: '8px' }}>
            {total > 0 ? Math.round((porGrabar / total) * 100) : 0}% del contenido planificado
          </div>
          <div style={{ position: 'absolute', right: '-5px', bottom: '-10px', fontSize: '60px', opacity: 0.03 }}>⏳</div>
        </div>

        {/* En Edición */}
        <div className="metric-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '4px solid var(--st-edicion)',
          borderRadius: '12px',
          padding: '20px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.5px' }}>En Edición</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '8px', fontFamily: 'inherit' }}>{edicion}</div>
          <div style={{ fontSize: '11px', color: 'var(--st-edicion)', marginTop: '8px' }}>
            {total > 0 ? Math.round((edicion / total) * 100) : 0}% en proceso creativo
          </div>
          <div style={{ position: 'absolute', right: '-5px', bottom: '-10px', fontSize: '60px', opacity: 0.03 }}>✂️</div>
        </div>

        {/* Listos / Publicados */}
        <div className="metric-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '4px solid var(--st-terminado)',
          borderRadius: '12px',
          padding: '20px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.5px' }}>Completado / Listo</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '8px', fontFamily: 'inherit' }}>{terminado + publicado}</div>
          <div style={{ fontSize: '11px', color: 'var(--st-terminado)', marginTop: '8px' }}>
            {pctCompletado}% de publicaciones finalizadas
          </div>
          <div style={{ position: 'absolute', right: '-5px', bottom: '-10px', fontSize: '60px', opacity: 0.03 }}>✅</div>
        </div>
      </div>

      {/* Sección de Gráficos Principales */}
      <div className="charts-container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '24px',
        marginBottom: '30px'
      }}>
        {/* Gráfico 1: Anillos de Plataformas (Estilo Telemetría) */}
        <div className="chart-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '0.5px' }}>
            Distribución por Plataforma
          </h3>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-around',
            alignItems: 'center',
            gap: '16px',
            flexGrow: 1
          }}>
            {Object.entries(plataformasMap).map(([key, data]) => {
              const ringRadius = 32;
              const ringCircumference = 2 * Math.PI * ringRadius;
              const ratio = total > 0 ? data.count / total : 0;
              const strokeOffset = ringCircumference - (ratio * ringCircumference);

              return (
                <div key={key} style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minWidth: '90px'
                }}>
                  {/* SVG Anillo de Progreso */}
                  <div style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <svg width="80" height="80" viewBox="0 0 80 80" style={{ transform: 'rotate(-90deg)' }}>
                      {/* Fondo */}
                      <circle
                        cx="40"
                        cy="40"
                        r={ringRadius}
                        fill="transparent"
                        stroke="var(--surface-hover)"
                        strokeWidth="7"
                      />
                      {/* Anillo de Color */}
                      <circle
                        cx="40"
                        cy="40"
                        r={ringRadius}
                        fill="transparent"
                        stroke={data.color}
                        strokeWidth="7"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={strokeOffset}
                        strokeLinecap="round"
                        style={{
                          transition: 'stroke-dashoffset 0.8s ease-out',
                          filter: `drop-shadow(0 0 4px color-mix(in srgb, ${data.color} 25%, transparent))`
                        }}
                      />
                    </svg>
                    {/* Texto central */}
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      fontSize: '14px',
                      fontWeight: '800',
                      color: 'var(--text-primary)',
                      fontFamily: 'inherit'
                    }}>
                      {data.count}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: '800', marginTop: '8px', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{data.label}</span>
                  <span style={{ fontSize: '9.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {total > 0 ? Math.round((data.count / total) * 100) : 0}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gráfico 2: Columnas de Estado */}
        <div className="chart-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h3 style={{ margin: '0 0 24px 0', fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '0.5px' }}>
            Balance del Flujo de Producción
          </h3>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            height: '160px',
            padding: '0 10px',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: '12px'
          }}>
            {(() => {
              const maxCount = Math.max(porGrabar, edicion, terminado, publicado, 1);
              const states = [
                { label: 'Pendiente', count: porGrabar, color: 'var(--st-pendiente)' },
                { label: 'En edición', count: edicion, color: 'var(--st-edicion)' },
                { label: 'Terminado', count: terminado, color: 'var(--st-terminado)' },
                { label: 'Publicado', count: publicado, color: 'var(--st-publicado)' }
              ];

              return states.map((s, idx) => {
                const heightPct = (s.count / maxCount) * 100;
                return (
                  <div key={idx} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    margin: '0 8px'
                  }}>
                    <div style={{ fontSize: '11px', fontWeight: '800', color: s.color, marginBottom: '6px', fontFamily: 'inherit' }}>
                      {s.count}
                    </div>
                    {/* Barra */}
                    <div style={{
                      width: '100%',
                      height: '120px',
                      display: 'flex',
                      alignItems: 'flex-end'
                    }}>
                      <div style={{
                        width: '100%',
                        height: `${heightPct}%`,
                        background: `linear-gradient(180deg, color-mix(in srgb, ${s.color} 38%, transparent) 0%, color-mix(in srgb, ${s.color} 6%, transparent) 100%)`,
                        borderTop: `3.5px solid ${s.color}`,
                        borderRadius: '4px 4px 0 0',
                        boxShadow: 'var(--shadow-md)',
                        transition: 'height 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                      }} />
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      {s.label}
                    </span>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* Gráfico 3: Distribución por Formato / Tipo de Trabajo */}
        <div className="chart-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '0.5px' }}>
            Tipos de Trabajo / Formatos
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', justifyContent: 'center', flexGrow: 1 }}>
            {Object.entries(formatosMap).map(([key, fData]) => {
              const pct = total > 0 ? Math.round((fData.count / total) * 100) : 0;
              return (
                <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>{fData.icon}</span> {fData.label}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                      <strong style={{ color: fData.color, fontFamily: 'inherit' }}>{fData.count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '5px', background: 'var(--surface-hover)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: fData.color,
                      borderRadius: '3px',
                      boxShadow: 'none',
                      transition: 'width 0.8s ease'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid de Secciones Secundarias (Marcas y Entregas) */}
      <div className="details-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '24px'
      }}>
        {/* Marcas más Activas */}
        <div className="details-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          padding: '24px'
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)' }}>
            Marcas con Mayor Actividad
          </h3>
          {marcasStats.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '13px' }}>
              Sin datos de marcas activas.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {marcasStats.map((marca, i) => {
                const maxTotal = marcasStats[0]?.total || 1;
                const progressPct = (marca.total / maxTotal) * 100;
                return (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                      <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{marca.nombre}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        <strong style={{ color: 'var(--accent)', fontFamily: 'inherit' }}>{marca.total}</strong> total /{' '}
                        <strong style={{ color: 'var(--st-pendiente)', fontFamily: 'inherit' }}>{marca.pendientes}</strong> pendientes
                      </span>
                    </div>
                    {/* Barra de progreso */}
                    <div style={{ width: '100%', height: '6px', background: 'var(--surface-subtle)', borderRadius: '3px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                      <div style={{
                        width: `${progressPct}%`,
                        height: '100%',
                        background: 'var(--accent-fill)',
                        boxShadow: 'var(--shadow-md)',
                        borderRadius: '3px'
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cronograma Próximos 7 días */}
        <div className="details-card" style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          padding: '24px'
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)' }}>
            Cronograma: Entregas Semanales
          </h3>
          {proximasEntregas.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '30px',
              color: 'var(--text-muted)',
              fontSize: '12px',
              border: '1px dashed var(--border-subtle)',
              borderRadius: '8px'
            }}>
              <span>🏁 ¡Agenda al día!</span>
              <span style={{ fontSize: '10.5px', marginTop: '4px' }}>No hay videos pendientes de entrega para los próximos 7 días.</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {proximasEntregas.map((pub) => {
                const dateObj = parseLocalDate(pub.fechaEntrega!);
                const day = dateObj.getDate();
                const monthName = dateObj.toLocaleDateString('es-ES', { month: 'short' }).toUpperCase().replace('.', '');
                
                return (
                  <div key={pub.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    gap: '12px'
                  }}>
                    {/* Fecha circular */}
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-strong)',
                      background: 'rgb(var(--accent-rgb) / 0.04)'
                    }}>
                      <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1' }}>{day}</span>
                      <span style={{ fontSize: '8px', color: 'var(--accent)', fontWeight: '800', marginTop: '2px' }}>{monthName}</span>
                    </div>

                    {/* Texto */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4 style={{ margin: 0, fontSize: '12px', fontWeight: '800', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {pub.titulo}
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: '10.5px' }}>
                        <span style={{
                          backgroundColor: 'var(--surface-hover)',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          fontWeight: '700',
                          color: 'var(--text-primary)'
                        }}>
                          {pub.cliente?.nombre || 'Marca'}
                        </span>
                        <span style={{
                          color: pub.estado === 'POR_GRABAR' ? 'var(--st-pendiente)' : 'var(--st-edicion)',
                          fontWeight: '800'
                        }}>
                          ● {pub.estado === 'POR_GRABAR' ? 'GRABACIÓN PENDIENTE' : 'EDICIÓN'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      
      {/* Animación del pulso de estado neón */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.5; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default DashboardPage;
