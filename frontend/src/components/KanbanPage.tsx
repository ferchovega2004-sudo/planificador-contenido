import React, { useState, useEffect } from 'react';
import { api, Publicacion, Cliente, TipoContenido, FORMATOS_DISPONIBLES, getFormatosDisponiblesParaUsuario } from '../services/api';
import { toLocalDateInputString, toISODateString, formatDateDisplay, parseLocalDate, compareCalendarDates } from '../utils/dateUtils';
import DetallePublicacionModal from './DetallePublicacionModal';
import ContextMenu from './ContextMenu';

const renderPlatformIcon = (plataforma: string) => {
  switch (plataforma) {
    case 'INSTAGRAM':
      return (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
        </svg>
      );
    case 'TIKTOK':
      return (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"></path>
        </svg>
      );
    case 'SHORTS':
      return (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
          <polygon points="23 7 16 12 23 17 23 7"></polygon>
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
        </svg>
      );
    case 'FACEBOOK':
      return (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
        </svg>
      );
    default:
      return (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
      );
  }
};

const KanbanPage: React.FC = () => {
  const usrActual = api.getUsuarioActual();
  const esEditor = usrActual?.rol === 'EDITOR';
  const formatosDisponibles = getFormatosDisponiblesParaUsuario(usrActual);

  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
  const [activeColTab, setActiveColTab] = useState<'POR_GRABAR' | 'EDICION' | 'TERMINADO' | 'PUBLICADO'>('POR_GRABAR');
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteFiltrado, setClienteFiltrado] = useState<number | 'TODOS'>('TODOS');
  const [formatoFiltrado, setFormatoFiltrado] = useState<TipoContenido | 'TODOS'>('TODOS');
  const [draggedOverCol, setDraggedOverCol] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const platformColors: Record<string, { bg: string; text: string; label: string }> = {
    INSTAGRAM: { bg: 'rgb(var(--pl-instagram-rgb) / 0.14)', text: 'var(--pl-instagram)', label: 'Instagram' },
    TIKTOK: { bg: 'rgb(var(--pl-tiktok-rgb) / 0.14)', text: 'var(--pl-tiktok)', label: 'TikTok' },
    SHORTS: { bg: 'rgb(var(--danger-rgb) / 0.14)', text: 'var(--danger)', label: 'Shorts' },
    FACEBOOK: { bg: 'rgb(var(--fmt-carrusel-rgb) / 0.14)', text: 'var(--fmt-carrusel)', label: 'Facebook' },
    OTRO: { bg: 'var(--surface-hover)', text: 'var(--text-secondary)', label: 'Otro' }
  };

  const formatoColors: Record<string, { bg: string; text: string; label: string; icon: string }> = {
    REEL: { bg: 'rgb(var(--fmt-reel-rgb) / 0.14)', text: 'var(--fmt-reel)', label: 'Reel', icon: '🎬' },
    VIDEO: { bg: 'rgb(var(--fmt-video-rgb) / 0.14)', text: 'var(--fmt-video)', label: 'Video', icon: '📹' },
    FLYER: { bg: 'rgb(var(--fmt-flyer-rgb) / 0.14)', text: 'var(--fmt-flyer)', label: 'Flyer', icon: '🖼️' },
    CARRUSEL: { bg: 'rgb(var(--fmt-carrusel-rgb) / 0.14)', text: 'var(--fmt-carrusel)', label: 'Carrusel', icon: '📚' },
    PAGINA_WEB: { bg: 'rgb(var(--fmt-web-rgb) / 0.14)', text: 'var(--fmt-web)', label: 'Web', icon: '🌐' },
  };

  // Filtros de mes, año y semana
  const [mesFiltrado, setMesFiltrado] = useState<number | 'TODOS'>(new Date().getMonth());
  const [anioFiltrado, setAnioFiltrado] = useState<number>(new Date().getFullYear());
  const [semanaFiltrada, setSemanaFiltrada] = useState<number | 'TODOS'>('TODOS');

  const mesesNombres = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const anios = [2025, 2026, 2027, 2028];
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal de Detalle
  const [selectedPub, setSelectedPub] = useState<Publicacion | null>(null);

  // Formulario rápido para crear tarea
  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevoClienteId, setNuevoClienteId] = useState<number | ''>('');
  const [nuevoTipoContenido, setNuevoTipoContenido] = useState<TipoContenido>(() => {
    const list = getFormatosDisponiblesParaUsuario(api.getUsuarioActual());
    return list.length > 0 ? list[0].id : 'REEL';
  });
  const [nuevaFecha, setNuevaFecha] = useState('');
  const [creando, setCreando] = useState(false);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [clientesData, publicacionesData] = await Promise.all([
        api.getClientes(),
        api.getPublicaciones()
      ]);
      
      setClientes(clientesData);
      setPublicaciones(publicacionesData);

      if (clientesData.length > 0 && !nuevoClienteId) {
        setNuevoClienteId(clientesData[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Obtener semanas del mes para filtro dinámico
  const getSemanasDelMes = (mes: number, anio: number) => {
    const semanas = [];
    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);

    let actual = new Date(primerDia);
    const dayOfWeek = actual.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    actual.setDate(actual.getDate() + diffToMonday);

    while (actual <= ultimoDia) {
      const inicioSemana = new Date(actual);
      const finSemana = new Date(actual);
      finSemana.setDate(finSemana.getDate() + 6);

      semanas.push({
        inicio: inicioSemana,
        fin: finSemana,
        label: `Semana del ${inicioSemana.getDate()} de ${mesesNombres[inicioSemana.getMonth()].substring(0, 3)} al ${finSemana.getDate()} de ${mesesNombres[finSemana.getMonth()].substring(0, 3)}`
      });

      actual.setDate(actual.getDate() + 7);
    }

    return semanas;
  };

  // Filtrado de publicaciones
  const publicacionesFiltradas = publicaciones.filter((pub) => {
    // Filtrar por cliente
    if (clienteFiltrado !== 'TODOS' && pub.clienteId !== clienteFiltrado) return false;
    
    // Filtrar por formato / tipo de contenido asignado
    if (formatoFiltrado !== 'TODOS' && pub.tipoContenido !== formatoFiltrado) return false;

    // Filtrar por mes y año (usando fecha de entrega si existe, o programada)
    const fechaBase = pub.fechaEntrega || pub.fechaProgramada;
    const d = parseLocalDate(fechaBase);
    if (mesFiltrado !== 'TODOS' && d.getMonth() !== mesFiltrado) return false;
    if (d.getFullYear() !== anioFiltrado) return false;

    // Filtrar por semana
    if (semanaFiltrada !== 'TODOS' && mesFiltrado !== 'TODOS') {
      const semanas = getSemanasDelMes(Number(mesFiltrado), anioFiltrado);
      const sem = semanas[semanaFiltrada];
      if (sem) {
        const dComp = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
        const iniComp = new Date(sem.inicio.getFullYear(), sem.inicio.getMonth(), sem.inicio.getDate()).getTime();
        const finComp = new Date(sem.fin.getFullYear(), sem.fin.getMonth(), sem.fin.getDate()).getTime();
        
        if (dComp < iniComp || dComp > finComp) return false;
      }
    }

    // Filtrar por búsqueda de texto
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchTitulo = pub.titulo.toLowerCase().includes(term);
      const matchNotas = pub.notas ? pub.notas.toLowerCase().includes(term) : false;
      if (!matchTitulo && !matchNotas) return false;
    }
    
    return true;
  });

  // Métricas para los KPIs
  const totalKpis = publicacionesFiltradas.length;
  const porGrabarKpis = publicacionesFiltradas.filter(p => p.estado === 'POR_GRABAR').length;
  const enEdicionKpis = publicacionesFiltradas.filter(p => p.estado === 'EDICION').length;
  const terminadasKpis = publicacionesFiltradas.filter(p => p.estado === 'TERMINADO').length;
  const publicadasKpis = publicacionesFiltradas.filter(p => p.estado === 'PUBLICADO').length;

  // Agrupar publicaciones por estado
  const columnas: any = {
    POR_GRABAR: {
      titulo: 'Pendientes',
      items: publicacionesFiltradas.filter((p) => p.estado === 'POR_GRABAR')
    },
    EDICION: {
      titulo: 'En proceso de edición',
      items: publicacionesFiltradas.filter((p) => p.estado === 'EDICION')
    },
    TERMINADO: {
      titulo: 'Terminado',
      items: publicacionesFiltradas.filter((p) => p.estado === 'TERMINADO')
    }
  };

  if (!esEditor) {
    columnas.PUBLICADO = {
      titulo: 'Publicado',
      items: publicacionesFiltradas.filter((p) => p.estado === 'PUBLICADO')
    };
  }

  // Estado para el menú contextual
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; pub: Publicacion } | null>(null);

  const handleContextMenu = (e: React.MouseEvent, pub: Publicacion) => {
    const currentUsr = api.getUsuarioActual();
    if (currentUsr?.rol === 'ACOMPAÑANTE') return; // Acompañante no puede modificar
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, pub });
  };

  const handleMoverSiguienteMes = async (pub: Publicacion) => {
    try {
      const d = parseLocalDate(pub.fechaEntrega || pub.fechaProgramada);
      d.setMonth(d.getMonth() + 1);
      const nuevaISO = toISODateString(d);
      await api.updatePublicacion(pub.id, {
        fechaProgramada: nuevaISO || undefined,
        fechaEntrega: pub.fechaEntrega ? nuevaISO : undefined,
        fechaPublicacion: pub.fechaPublicacion ? nuevaISO : undefined
      });
      cargarDatos();
    } catch (err: any) {
      setError(err.message || 'Error al reprogramar al siguiente mes');
    }
  };

  const handleCambiarEstado = async (pub: Publicacion, nuevoEstado: typeof pub.estado) => {
    try {
      await api.updatePublicacion(pub.id, { estado: nuevoEstado });
      cargarDatos();
    } catch (err: any) {
      setError(err.message || 'Error al cambiar el estado');
    }
  };

  const handleDuplicarPublicacion = async (pub: Publicacion) => {
    try {
      await api.createPublicacion({
        titulo: `${pub.titulo} (Copia)`,
        clienteId: pub.clienteId,
        fechaProgramada: pub.fechaProgramada,
        estado: pub.estado,
        guion: pub.guion || '',
        driveUrl: pub.driveUrl || '',
        notas: pub.notas || '',
      });
      cargarDatos();
    } catch (err: any) {
      setError(err.message || 'Error al duplicar la publicación');
    }
  };

  const handleEliminarPublicacion = async (pub: Publicacion) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar la publicación "${pub.titulo}"?`)) {
      try {
        await api.deletePublicacion(pub.id);
        cargarDatos();
      } catch (err: any) {
        setError(err.message || 'Error al eliminar la publicación');
      }
    }
  };

  const contextMenuOptions = contextMenu ? [
    {
      label: 'Mover al Siguiente Mes',
      onClick: () => handleMoverSiguienteMes(contextMenu.pub)
    },
    {
      label: 'Cambiar Estado',
      subMenu: [
        { label: 'Pendiente', onClick: () => handleCambiarEstado(contextMenu.pub, 'POR_GRABAR') },
        { label: 'En Edición', onClick: () => handleCambiarEstado(contextMenu.pub, 'EDICION') },
        { label: 'Terminado', onClick: () => handleCambiarEstado(contextMenu.pub, 'TERMINADO') },
        ...(!esEditor ? [{ label: 'Publicado', onClick: () => handleCambiarEstado(contextMenu.pub, 'PUBLICADO') }] : [])
      ]
    },
    {
      label: 'Duplicar Publicación',
      onClick: () => handleDuplicarPublicacion(contextMenu.pub)
    },
    {
      label: 'Eliminar Publicación',
      className: 'delete',
      divider: true,
      onClick: () => handleEliminarPublicacion(contextMenu.pub)
    }
  ] : [];

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, id: number) => {
    e.dataTransfer.setData('text/plain', id.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Permitir soltar
  };

  const handleDrop = async (e: React.DragEvent, nuevoEstado: 'POR_GRABAR' | 'EDICION' | 'TERMINADO' | 'PUBLICADO') => {
    e.preventDefault();
    setDraggedOverCol(null);
    const idStr = e.dataTransfer.getData('text/plain');
    if (!idStr) return;

    const id = parseInt(idStr);
    if (isNaN(id)) return;

    if (esEditor && nuevoEstado === 'PUBLICADO') return;

    // Buscar si ya tiene ese estado para ahorrar consulta
    const pub = publicaciones.find((p) => p.id === id);
    if (pub && pub.estado === nuevoEstado) return;

    // Actualización optimista
    setPublicaciones((prev) =>
      prev.map((p) => (p.id === id ? { ...p, estado: nuevoEstado } : p))
    );

    try {
      await api.updatePublicacion(id, { estado: nuevoEstado });
    } catch (err: any) {
      setError(err.message || 'Error al actualizar el estado de la tarea');
      // Revertir en caso de error
      cargarDatos();
    }
  };

  const handleCrearTarea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoTitulo.trim() || !nuevoClienteId || !nuevaFecha) {
      setError('Todos los campos son requeridos para crear una tarea');
      return;
    }

    setCreando(true);
    setError(null);

    const fechaISO = toISODateString(nuevaFecha);

    try {
      await api.createPublicacion({
        titulo: nuevoTitulo.trim(),
        clienteId: Number(nuevoClienteId),
        tipoContenido: nuevoTipoContenido,
        fechaProgramada: fechaISO || new Date().toISOString(),
        fechaEntrega: fechaISO,
        fechaPublicacion: fechaISO,
        estado: 'POR_GRABAR'
      });
      setNuevoTitulo('');
      setNuevoTipoContenido('REEL');
      setNuevaFecha('');
      setMostrarCrear(false);
      cargarDatos();
    } catch (err: any) {
      setError(err.message || 'Error al crear la publicación');
    } finally {
      setCreando(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Flujo de Publicaciones</h1>
          <p className="page-subtitle">Arrastra y suelta las publicaciones para actualizar su estado de producción</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {/* Filtro por marca */}
          <div className="filter-select">
            <select
              value={clienteFiltrado}
              onChange={(e) => setClienteFiltrado(e.target.value === 'TODOS' ? 'TODOS' : Number(e.target.value))}
            >
              <option value="TODOS">Todas las marcas</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Formato / Rol Asignado */}
          <div className="filter-select">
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

          {/* Filtro por Mes */}
          <div className="filter-select">
            <select
              value={mesFiltrado}
              onChange={(e) => {
                setMesFiltrado(e.target.value === 'TODOS' ? 'TODOS' : Number(e.target.value));
                setSemanaFiltrada('TODOS');
              }}
            >
              <option value="TODOS">Todos los meses</option>
              {mesesNombres.map((m, idx) => (
                <option key={idx} value={idx}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Año */}
          <div className="filter-select">
            <select
              value={anioFiltrado}
              onChange={(e) => {
                setAnioFiltrado(Number(e.target.value));
                setSemanaFiltrada('TODOS');
              }}
            >
              {anios.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Semana */}
          {mesFiltrado !== 'TODOS' && (
            <div className="filter-select">
              <select
                value={semanaFiltrada}
                onChange={(e) => setSemanaFiltrada(e.target.value === 'TODOS' ? 'TODOS' : Number(e.target.value))}
              >
                <option value="TODOS">Todas las semanas</option>
                {getSemanasDelMes(Number(mesFiltrado), anioFiltrado).map((sem, idx) => (
                  <option key={idx} value={idx}>
                    {sem.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Búsqueda de publicaciones */}
          <div className="search-bar" style={{ width: '220px', padding: '6px 12px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5" style={{ marginRight: '6px' }}>
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por título..."
              style={{ fontSize: '12px' }}
            />
            {searchTerm && (
              <span 
                onClick={() => setSearchTerm('')} 
                style={{ cursor: 'pointer', color: 'var(--text-muted)', fontSize: '14px', marginLeft: '4px', fontWeight: 'bold' }}
                title="Limpiar búsqueda"
              >
                &times;
              </span>
            )}
          </div>

          <button onClick={() => setMostrarCrear(true)} className="btn-primary">
            + Programar Publicación
          </button>
        </div>
      </div>

      {/* Fila de Métricas / KPIs */}
      <div className="kpi-row" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '20px'
      }}>
        <div className="kpi-card" style={{
          background: 'var(--surface-subtle)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Planificadas</span>
          <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)' }}>{totalKpis}</span>
        </div>
        <div className="kpi-card" style={{
          background: 'var(--surface-subtle)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '4px solid var(--st-pendiente)',
          borderRadius: '8px',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pendientes</span>
          <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--st-pendiente)' }}>{porGrabarKpis}</span>
        </div>
        <div className="kpi-card" style={{
          background: 'var(--surface-subtle)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '4px solid var(--st-edicion)',
          borderRadius: '8px',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>En Edición</span>
          <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--st-edicion)' }}>{enEdicionKpis}</span>
        </div>
        <div className="kpi-card" style={{
          background: 'var(--surface-subtle)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '4px solid var(--st-terminado)',
          borderRadius: '8px',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Terminadas</span>
          <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--st-terminado)' }}>{terminadasKpis}</span>
        </div>
        {!esEditor && (
          <div className="kpi-card" style={{
            background: 'var(--surface-subtle)',
            border: '1px solid var(--border-subtle)',
            borderLeft: '4px solid var(--st-publicado)',
            borderRadius: '8px',
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Publicadas</span>
            <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--st-publicado)' }}>{publicadasKpis}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '16px' }}>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-state">Cargando tablero...</div>
      ) : (
        <>
          {/* Pestañas de columnas para dispositivos móviles */}
          <div className="kanban-mobile-tabs">
            {Object.entries(columnas).map(([estadoKey, col]: any) => (
              <button
                key={estadoKey}
                type="button"
                className={`kanban-mobile-tab-btn ${activeColTab === estadoKey ? 'active' : ''}`}
                onClick={() => setActiveColTab(estadoKey as any)}
              >
                {col.titulo} ({col.items.length})
              </button>
            ))}
          </div>

          <div className="kanban-board">
            {Object.entries(columnas).map(([estadoKey, col]: [string, any]) => {
              const colAccentColors: Record<string, string> = {
                POR_GRABAR: 'var(--st-pendiente)',
                EDICION: 'var(--st-edicion)',
                TERMINADO: 'var(--st-terminado)',
                PUBLICADO: 'var(--st-publicado)'
              };
              const isDraggedOver = draggedOverCol === estadoKey;

              return (
                <div
                  key={estadoKey}
                  className={`kanban-column ${isDraggedOver ? 'drag-over' : ''} ${activeColTab === estadoKey ? 'active-mobile-col' : ''}`}
                onDragOver={handleDragOver}
                onDragEnter={() => setDraggedOverCol(estadoKey)}
                onDragLeave={() => setDraggedOverCol(null)}
                onDrop={(e) => handleDrop(e, estadoKey as any)}
              >
                <div 
                  className="kanban-column-header" 
                  style={{ 
                    borderTop: `3px solid ${colAccentColors[estadoKey]}`,
                    borderBottom: '1.5px solid var(--border-strong)',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px'
                  }}
                >
                  <h3 className="kanban-column-title" style={{ fontSize: '13px', fontWeight: '800', margin: 0, textTransform: 'uppercase', color: colAccentColors[estadoKey] }}>
                    {col.titulo}
                  </h3>
                  <span 
                    className="kanban-badge" 
                    style={{ 
                      backgroundColor: `color-mix(in srgb, ${colAccentColors[estadoKey]} 8%, transparent)`,
                      color: colAccentColors[estadoKey],
                      border: `1px solid color-mix(in srgb, ${colAccentColors[estadoKey]} 20%, transparent)`,
                      padding: '2px 8px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: '800'
                    }}
                  >
                    {col.items.length}
                  </span>
                </div>
                <div className="kanban-column-body">
                  {col.items.length === 0 ? (
                    <div className="kanban-empty-zone">Arrastra aquí</div>
                  ) : (
                    col.items.map((pub: Publicacion) => {
                      const fechaFormateada = formatDateDisplay(pub.fechaEntrega || pub.fechaProgramada, {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short'
                      });
                      return (
                        <div
                          key={pub.id}
                          className={`kanban-card card-${pub.estado.toLowerCase().replace('_', '-')}`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, pub.id)}
                          onContextMenu={(e) => handleContextMenu(e, pub)}
                          onClick={() => setSelectedPub(pub)}
                        >
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap' }}>
                            <span className="kanban-card-tag">{pub.cliente.nombre}</span>
                            {pub.tipoContenido && formatoColors[pub.tipoContenido] && (
                              <span
                                style={{
                                  fontSize: '9px',
                                  fontWeight: '800',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  backgroundColor: formatoColors[pub.tipoContenido].bg,
                                  color: formatoColors[pub.tipoContenido].text,
                                  border: `1px solid color-mix(in srgb, ${formatoColors[pub.tipoContenido].text} 20%, transparent)`,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px'
                                }}
                              >
                                <span>{formatoColors[pub.tipoContenido].icon}</span>
                                <span>{formatoColors[pub.tipoContenido].label}</span>
                              </span>
                            )}
                            {pub.plataforma && platformColors[pub.plataforma] && (
                              <span
                                style={{
                                  fontSize: '9px',
                                  fontWeight: '800',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  backgroundColor: platformColors[pub.plataforma].bg,
                                  color: platformColors[pub.plataforma].text,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.5px',
                                  border: `1px solid color-mix(in srgb, ${platformColors[pub.plataforma].text} 20%, transparent)`,
                                  display: 'inline-flex',
                                  alignItems: 'center'
                                }}
                              >
                                {renderPlatformIcon(pub.plataforma)}
                                {platformColors[pub.plataforma].label}
                              </span>
                            )}
                          </div>
                          <h4 className="kanban-card-title">{pub.titulo}</h4>
                          {/* Acciones de cambio de estado rápido para móviles */}
                          <div className="kanban-card-mobile-actions">
                            {pub.estado !== 'POR_GRABAR' && (
                              <button
                                type="button"
                                className="kanban-mobile-action-btn tag-por-grabar"
                                onClick={(e) => { e.stopPropagation(); handleCambiarEstado(pub, 'POR_GRABAR'); }}
                                title="Mover a Pendiente"
                              >
                                Pendiente
                              </button>
                            )}
                            {pub.estado !== 'EDICION' && (
                              <button
                                type="button"
                                className="kanban-mobile-action-btn tag-edicion"
                                onClick={(e) => { e.stopPropagation(); handleCambiarEstado(pub, 'EDICION'); }}
                                title="Mover a Edición"
                              >
                                En Edición
                              </button>
                            )}
                            {pub.estado !== 'TERMINADO' && (
                              <button
                                type="button"
                                className="kanban-mobile-action-btn tag-terminado"
                                onClick={(e) => { e.stopPropagation(); handleCambiarEstado(pub, 'TERMINADO'); }}
                                title="Mover a Terminado"
                              >
                                Terminado
                              </button>
                            )}
                            {!esEditor && pub.estado !== 'PUBLICADO' && (
                              <button
                                type="button"
                                className="kanban-mobile-action-btn tag-publicado"
                                onClick={(e) => { e.stopPropagation(); handleCambiarEstado(pub, 'PUBLICADO'); }}
                                title="Mover a Publicado"
                              >
                                Publicar
                              </button>
                            )}
                          </div>
                          <div className="kanban-card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                            <span className="kanban-card-date">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                              </svg>
                              {fechaFormateada}
                              {pub.horaPublicacion && (
                                <span style={{ marginLeft: '6px', color: 'var(--accent)', fontWeight: '700' }}>
                                  ⏰ {pub.horaPublicacion}
                                </span>
                              )}
                            </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {pub.driveUrl && (
                                <a
                                  href={pub.driveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="kanban-card-link-icon"
                                  title="Abrir carpeta de Drive"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    color: 'var(--accent)',
                                    transition: 'color 0.2s ease',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                                  </svg>
                                </a>
                              )}
                              {pub.responsable && (
                                <div
                                  title={`Responsable: ${pub.responsable.nombre}`}
                                  style={{
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    background: 'var(--accent-fill)',
                                    color: 'var(--on-accent)',
                                    fontSize: '8px',
                                    fontWeight: '800',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: 'none'
                                  }}
                                >
                                  {pub.responsable.nombre.substring(0, 2).toUpperCase()}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </>
    )}

      {/* Modal para programar publicación rápida */}
      {mostrarCrear && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h3>Programar Nueva Publicación</h3>
              <button className="close-btn" onClick={() => setMostrarCrear(false)}>&times;</button>
            </div>
            {clientes.length === 0 ? (
              <p className="text-muted" style={{ padding: '10px 0' }}>
                Primero debes registrar al menos una marca en la pestaña <strong>Clientes</strong>.
              </p>
            ) : (
              <form onSubmit={handleCrearTarea} className="form">
                <div className="form-group">
                  <label>Título / Descripción del Post</label>
                  <input
                    type="text"
                    value={nuevoTitulo}
                    onChange={(e) => setNuevoTitulo(e.target.value)}
                    placeholder="Ej: Promo de calzado deportivo"
                    required
                    disabled={creando}
                  />
                </div>

                <div className="form-group">
                  <label>Marca / Cliente</label>
                  <select
                    value={nuevoClienteId}
                    onChange={(e) => setNuevoClienteId(Number(e.target.value))}
                    required
                    disabled={creando}
                  >
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Tipo de Contenido / Formato</label>
                  <select
                    value={nuevoTipoContenido}
                    onChange={(e) => setNuevoTipoContenido(e.target.value as TipoContenido)}
                    disabled={creando}
                  >
                    {formatosDisponibles.map((f) => (
                      <option key={f.id} value={f.id}>{f.icon} {f.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Fecha Programada</label>
                  <input
                    type="date"
                    value={nuevaFecha}
                    onChange={(e) => setNuevaFecha(e.target.value)}
                    required
                    disabled={creando}
                  />
                </div>

                <div className="modal-footer" style={{ marginTop: '20px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setMostrarCrear(false)}
                    disabled={creando}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn-primary" disabled={creando}>
                    {creando ? 'Programando...' : 'Programar'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal de Detalle de Producción */}
      {selectedPub && (
        <DetallePublicacionModal
          publicacion={selectedPub}
          clientesList={clientes}
          onClose={() => setSelectedPub(null)}
          onSave={() => {
            setSelectedPub(null);
            cargarDatos();
          }}
          onDelete={() => {
            setSelectedPub(null);
            cargarDatos();
          }}
          readOnly={api.getUsuarioActual()?.rol === 'ACOMPAÑANTE'}
        />
      )}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          options={contextMenuOptions}
        />
      )}
    </div>
  );
};

export default KanbanPage;
