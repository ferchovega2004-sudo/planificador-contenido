import React, { useState, useEffect } from 'react';
import { api, Usuario, Cliente, TipoContenido, FORMATOS_DISPONIBLES, PRESETS_TRABAJO } from '../services/api';
import ConfirmDialog from './ConfirmDialog';

const UsuariosPage: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estados para creación
  const [nombre, setNombre] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<Usuario['rol']>('USER');
  const [formatosSeleccionados, setFormatosSeleccionados] = useState<TipoContenido[]>([
    'REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'
  ]);
  const [creando, setCreando] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Password visibility & strength states
  const [showPassword, setShowPassword] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // Estados para cambiar contraseña
  const [cambiarPassUser, setCambiarPassUser] = useState<Usuario | null>(null);
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [cambiandoPass, setCambiandoPass] = useState(false);

  // Estados para ConfirmDialog
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState<number | string | null>(null);

  // Estados para marcas asignadas
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [marcasSeleccionadas, setMarcasSeleccionadas] = useState<number[]>([]);
  const [marcasPermitidasMap, setMarcasPermitidasMap] = useState<Record<string, string[]>>({});
  const [gestionarMarcasUser, setGestionarMarcasUser] = useState<Usuario | null>(null);
  const [gestionarMarcasSeleccionadas, setGestionarMarcasSeleccionadas] = useState<number[]>([]);
  const [guardandoMarcas, setGuardandoMarcas] = useState(false);

  // Estados para gestionar formatos / tipo de trabajo de usuario existente
  const [gestionarFormatosUser, setGestionarFormatosUser] = useState<Usuario | null>(null);
  const [editRol, setEditRol] = useState<Usuario['rol']>('USER');
  const [editFormatos, setEditFormatos] = useState<TipoContenido[]>([]);
  const [guardandoFormatos, setGuardandoFormatos] = useState(false);

  const getPasswordStrength = (pass: string) => {
    if (pass.length < 6) return { label: 'Muy corta', color: 'var(--danger)' };
    const hasLetters = /[a-zA-Z]/.test(pass);
    const hasNums = /\d/.test(pass);
    const hasSpecial = /[^a-zA-Z0-9]/.test(pass);
    
    let score = 0;
    if (pass.length >= 8) score++;
    if (hasLetters) score++;
    if (hasNums) score++;
    if (hasSpecial) score++;
    
    if (score <= 1) return { label: 'Débil ⚠️', color: 'var(--st-pendiente)' };
    if (score === 2 || score === 3) return { label: 'Media 👍', color: 'var(--st-edicion)' };
    return { label: 'Fuerte 💪', color: 'var(--st-terminado)' };
  };

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [usrData, clientesData, asociaciones] = await Promise.all([
        api.getUsuarios(),
        api.getClientes(),
        api.getAsociacionesUsuarioClientes()
      ]);
      
      setUsuarios(usrData);
      setClientes(clientesData);
      
      const map: Record<string, string[]> = {};
      asociaciones.forEach((asc) => {
        if (!map[asc.usuarioId]) {
          map[asc.usuarioId] = [];
        }
        map[asc.usuarioId].push(asc.clienteNombre);
      });
      setMarcasPermitidasMap(map);
    } catch (err: any) {
      setError(err.message || 'Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const handleAplicarPresetCreacion = (preset: typeof PRESETS_TRABAJO[0]) => {
    setFormatosSeleccionados([...preset.formatos]);
    if (preset.id === 'VIDEO_EDITOR' || preset.id === 'GRAPHIC_DESIGNER') {
      setRol('EDITOR');
    } else if (preset.id === 'ACOMPANANTE_DEFAULT') {
      setRol('ACOMPAÑANTE');
    }
  };

  const handleCrearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !username || !password || !rol) {
      setError('Todos los campos son obligatorios');
      return;
    }

    if (formatosSeleccionados.length === 0 && rol !== 'ADMIN') {
      setError('Debes asignar al menos un tipo de contenido/formato de trabajo.');
      return;
    }

    setCreando(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const nuevoUsr = await api.registrarUsuario({
        nombre,
        username,
        password,
        rol,
        formatosPermitidos: formatosSeleccionados
      });

      if (rol !== 'ADMIN' && marcasSeleccionadas.length > 0) {
        await api.asignarMarcasAUsuario(nuevoUsr.id, marcasSeleccionadas);
      }

      setNombre('');
      setUsername('');
      setPassword('');
      setRol('USER');
      setFormatosSeleccionados(['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB']);
      setMarcasSeleccionadas([]);
      setShowPassword(false);
      setSuccessMsg('Usuario creado y configurado exitosamente');
      cargarUsuarios();
    } catch (err: any) {
      setError(err.message || 'Error al crear usuario');
    } finally {
      setCreando(false);
    }
  };

  const handleOpenGestionarFormatos = (usr: Usuario) => {
    setGestionarFormatosUser(usr);
    setEditRol(usr.rol);
    setEditFormatos(usr.formatosPermitidos || ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB']);
  };

  const handleGuardarFormatos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gestionarFormatosUser) return;

    if (editFormatos.length === 0 && editRol !== 'ADMIN') {
      setError('El usuario debe tener al menos un formato asignado.');
      return;
    }

    setGuardandoFormatos(true);
    setError(null);
    setSuccessMsg(null);

    try {
      await api.actualizarUsuario(gestionarFormatosUser.id, {
        rol: editRol,
        formatosPermitidos: editFormatos
      });
      setSuccessMsg(`Tipo de trabajo y permisos de ${gestionarFormatosUser.nombre} actualizados correctamente.`);
      setGestionarFormatosUser(null);
      cargarUsuarios();
    } catch (err: any) {
      setError(err.message || 'Error al actualizar formatos del usuario');
    } finally {
      setGuardandoFormatos(false);
    }
  };

  const handleGestionarMarcasClick = async (usr: Usuario) => {
    setGestionarMarcasUser(usr);
    try {
      const marcas = await api.getMarcasPermitidasPorUsuario(usr.id);
      setGestionarMarcasSeleccionadas(marcas);
    } catch (err: any) {
      setError(err.message || 'Error al cargar marcas del usuario');
    }
  };

  const handleGuardarMarcasAsignadas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gestionarMarcasUser) return;
    setGuardandoMarcas(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await api.asignarMarcasAUsuario(gestionarMarcasUser.id, gestionarMarcasSeleccionadas);
      setSuccessMsg(`Marcas de ${gestionarMarcasUser.nombre} actualizadas correctamente`);
      setGestionarMarcasUser(null);
      setGestionarMarcasSeleccionadas([]);
      cargarUsuarios();
    } catch (err: any) {
      setError(err.message || 'Error al guardar asignaciones de marca');
    } finally {
      setGuardandoMarcas(false);
    }
  };

  const handleEliminarClick = (id: number | string) => {
    setUsuarioAEliminar(id);
    setShowConfirmDelete(true);
  };

  const handleConfirmDelete = async () => {
    if (!usuarioAEliminar) return;
    setShowConfirmDelete(false);
    try {
      setError(null);
      await api.deleteUsuario(usuarioAEliminar);
      setSuccessMsg('Usuario desactivado y enviado a la papelera');
      cargarUsuarios();
    } catch (err: any) {
      setError(err.message || 'Error al eliminar usuario');
    } finally {
      setUsuarioAEliminar(null);
    }
  };

  const handleCambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cambiarPassUser || !nuevaContrasena) return;
    setCambiandoPass(true);
    setError(null);
    setSuccessMsg(null);

    try {
      await api.cambiarPassword(cambiarPassUser.id, nuevaContrasena);
      setSuccessMsg(`Contraseña actualizada para ${cambiarPassUser.nombre}`);
      setCambiarPassUser(null);
      setNuevaContrasena('');
      setShowChangePassword(false);
    } catch (err: any) {
      setError(err.message || 'Error al cambiar contraseña');
    } finally {
      setCambiandoPass(false);
    }
  };

  const listToRender = usuarios;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Gestión del Equipo y Tipos de Trabajo</h1>
          <p className="page-subtitle">Configura roles, marcas y los formatos de contenido específicos que cada miembro puede visualizar</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="alert alert-success">
          <span>{successMsg}</span>
        </div>
      )}

      <div className="split-layout">
        {/* Lista de Usuarios */}
        <div className="split-main card">
          <h2 className="card-title">
            Integrantes del Equipo ({listToRender.length})
          </h2>
          {loading ? (
            <div className="loading-state">Cargando usuarios...</div>
          ) : listToRender.length === 0 ? (
            <div className="empty-state">
              No hay usuarios registrados
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Nombre & Perfil</th>
                  <th>Rol Principal</th>
                  <th>Formatos / Tipo de Trabajo</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {listToRender.map((usr) => (
                  <tr key={usr.id}>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{usr.nombre}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>@{usr.username}</div>
                      {usr.rol !== 'ADMIN' && (
                        <div style={{ fontSize: '10.5px', color: 'var(--accent)', marginTop: '4px' }}>
                          🏷️ Marcas: {marcasPermitidasMap[usr.id]?.join(', ') || 'Todas / Ninguna'}
                        </div>
                      )}
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        backgroundColor: usr.rol === 'ADMIN' ? 'rgb(var(--accent-rgb) / 0.15)' : 'rgb(var(--fmt-flyer-rgb) / 0.15)',
                        color: 'var(--accent)',
                        border: usr.rol === 'ADMIN' ? '1px solid var(--border-strong)' : '1px solid rgb(var(--fmt-flyer-rgb) / 0.3)'
                      }}>
                        {usr.rol === 'ADMIN' && '👑 Administrador'}
                        {usr.rol === 'USER' && '📋 Operativo'}
                        {usr.rol === 'EDITOR' && '🎬 Editor'}
                        {usr.rol === 'ACOMPAÑANTE' && '🤝 Acompañante'}
                      </span>
                    </td>
                    <td>
                      {usr.rol === 'ADMIN' ? (
                        <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: '700' }}>
                          ⭐ Acceso Irrestricto
                        </span>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '240px' }}>
                          {(usr.formatosPermitidos || []).map((f) => {
                            const def = FORMATOS_DISPONIBLES.find(x => x.id === f);
                            return (
                              <span
                                key={f}
                                style={{
                                  fontSize: '10px',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  backgroundColor: f === 'PAGINA_WEB' ? 'rgb(var(--fmt-web-rgb) / 0.15)' : (f === 'REEL' || f === 'VIDEO' ? 'rgb(var(--fmt-reel-rgb) / 0.15)' : 'rgb(var(--fmt-flyer-rgb) / 0.15)'),
                                  color: f === 'PAGINA_WEB' ? 'var(--fmt-web)' : (f === 'REEL' || f === 'VIDEO' ? 'var(--fmt-reel)' : 'var(--fmt-flyer)'),
                                  border: '1px solid var(--border-subtle)'
                                }}
                              >
                                {def?.icon} {def?.id}
                              </span>
                            );
                          })}
                          {(!usr.formatosPermitidos || usr.formatosPermitidos.length === 0) && (
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Sin formatos asignados</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        {usr.rol !== 'ADMIN' && (
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: '11px', padding: '4px 8px' }}
                            onClick={() => handleOpenGestionarFormatos(usr)}
                            title="Configurar qué formatos de contenido puede ver este usuario"
                          >
                            🛠️ Formatos
                          </button>
                        )}
                        {usr.rol !== 'ADMIN' && (
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: '11px', padding: '4px 8px' }}
                            onClick={() => handleGestionarMarcasClick(usr)}
                            title="Gestionar acceso a marcas específicas"
                          >
                            🏷️ Marcas
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: '11px', padding: '4px 8px' }}
                          onClick={() => setCambiarPassUser(usr)}
                          title="Cambiar contraseña"
                        >
                          🔑 Clave
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: '11px', padding: '4px 8px', color: 'var(--danger)', borderColor: 'rgb(var(--danger-rgb) / 0.3)' }}
                          onClick={() => handleEliminarClick(usr.id)}
                          title="Desactivar usuario"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Formulario de Creación con Presets y Asignación de Formatos */}
        <div className="split-side card">
          <h2 className="card-title">Registrar Nuevo Integrante</h2>
          
          <form onSubmit={handleCrearUsuario} className="form">
            <div className="form-group">
              <label>Nombre Completo</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Carlos Mendoza"
                required
                disabled={creando}
              />
            </div>

            <div className="form-group">
              <label>Nombre de Usuario (Login)</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej. carlos.mendoza"
                required
                disabled={creando}
              />
            </div>

            <div className="form-group">
              <label>Contraseña Inicial</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                  disabled={creando}
                  style={{ paddingRight: '36px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    fontSize: '14px',
                    padding: 0
                  }}
                >
                  {showPassword ? '👁️' : '🙈'}
                </button>
              </div>
              {password && (
                <div style={{ marginTop: '6px', fontSize: '10.5px' }}>
                  Fuerza: <span style={{ fontWeight: '700', color: getPasswordStrength(password).color }}>
                    {getPasswordStrength(password).label}
                  </span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Rol Base</label>
              <select
                value={rol}
                onChange={(e) => {
                  const nuevoRol = e.target.value as any;
                  setRol(nuevoRol);
                  if (nuevoRol === 'ACOMPAÑANTE') {
                    setFormatosSeleccionados(['REEL', 'VIDEO', 'FLYER', 'CARRUSEL']);
                  } else if (nuevoRol === 'EDITOR') {
                    setFormatosSeleccionados(['REEL', 'VIDEO']);
                  } else if (nuevoRol === 'ADMIN' || nuevoRol === 'USER') {
                    setFormatosSeleccionados(['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB']);
                  }
                }}
                disabled={creando}
              >
                <option value="USER">📋 Operativo / Planner (Gestión general)</option>
                <option value="EDITOR">🎬 Editor / Producción (Visualización y edición de contenido)</option>
                <option value="ACOMPAÑANTE">🤝 Acompañante de Marca (Solo consulta de marcas)</option>
                <option value="ADMIN">👑 Administrador (Acceso total al sistema)</option>
              </select>
            </div>

            {rol !== 'ADMIN' && (
              <div className="form-group" style={{ marginTop: '8px' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Tipo de Trabajo / Formatos Asignados</span>
                  <span style={{ fontSize: '10px', color: 'var(--accent)' }}>Selección granular</span>
                </label>

                {/* Presets Rápidos */}
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  {PRESETS_TRABAJO.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => handleAplicarPresetCreacion(pr)}
                      className="btn-secondary"
                      style={{ fontSize: '10px', padding: '3px 7px', borderRadius: '4px' }}
                      title={pr.descripcion}
                    >
                      {pr.icon} {pr.label}
                    </button>
                  ))}
                </div>

                {/* Matriz de Checkboxes por Formato */}
                <div style={{
                  border: '1px solid var(--border-strong)',
                  padding: '8px',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  backgroundColor: 'var(--surface-input)'
                }}>
                  {FORMATOS_DISPONIBLES.map((f) => (
                    <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                      <input
                        type="checkbox"
                        checked={formatosSeleccionados.includes(f.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormatosSeleccionados([...formatosSeleccionados, f.id]);
                          } else {
                            setFormatosSeleccionados(formatosSeleccionados.filter(x => x !== f.id));
                          }
                        }}
                      />
                      <span>{f.icon} <strong>{f.label}</strong></span>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto' }}>{f.categoria}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {rol !== 'ADMIN' && (
              <div className="form-group" style={{ marginTop: '10px', marginBottom: '14px' }}>
                <label>Marcas Asignadas (Opcional)</label>
                <div style={{
                  maxHeight: '120px',
                  overflowY: 'auto',
                  border: '1px solid var(--border-strong)',
                  padding: '8px',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  backgroundColor: 'var(--surface-input)'
                }}>
                  {clientes.map((c) => (
                    <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                      <input
                        type="checkbox"
                        checked={marcasSeleccionadas.includes(c.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setMarcasSeleccionadas([...marcasSeleccionadas, c.id]);
                          } else {
                            setMarcasSeleccionadas(marcasSeleccionadas.filter((id) => id !== c.id));
                          }
                        }}
                      />
                      {c.nombre}
                    </label>
                  ))}
                  {clientes.length === 0 && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>No hay marcas registradas.</span>
                  )}
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={creando}>
              {creando ? 'Registrando...' : 'Crear y Configurar Usuario'}
            </button>
          </form>
        </div>
      </div>

      {/* Modal: Editar Tipo de Trabajo y Formatos de Usuario Existente */}
      {gestionarFormatosUser && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3>🛠️ Editar Tipo de Trabajo / Formatos</h3>
              <button className="close-btn" onClick={() => setGestionarFormatosUser(null)}>&times;</button>
            </div>
            
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>
              Configura qué publicaciones y formatos puede visualizar y gestionar <strong>{gestionarFormatosUser.nombre}</strong>.
            </p>

            <form onSubmit={handleGuardarFormatos} className="form">
              <div className="form-group">
                <label>Rol del Usuario</label>
                <select
                  value={editRol}
                  onChange={(e) => {
                    const nuevoRol = e.target.value as any;
                    setEditRol(nuevoRol);
                    if (nuevoRol === 'ACOMPAÑANTE') {
                      setEditFormatos(['REEL', 'VIDEO', 'FLYER', 'CARRUSEL']);
                    } else if (nuevoRol === 'EDITOR') {
                      setEditFormatos(['REEL', 'VIDEO']);
                    } else if (nuevoRol === 'ADMIN' || nuevoRol === 'USER') {
                      setEditFormatos(['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB']);
                    }
                  }}
                  disabled={guardandoFormatos}
                >
                  <option value="USER">📋 Operativo / Planner</option>
                  <option value="EDITOR">🎬 Editor / Producción</option>
                  <option value="ACOMPAÑANTE">🤝 Acompañante de Marca</option>
                  <option value="ADMIN">👑 Administrador</option>
                </select>
              </div>

              {editRol !== 'ADMIN' && (
                <div className="form-group">
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Formatos de Contenido Permitidos</span>
                  </label>

                  {/* Presets Rápidos */}
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    {PRESETS_TRABAJO.map((pr) => (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => {
                          setEditFormatos([...pr.formatos]);
                          if (pr.id === 'VIDEO_EDITOR' || pr.id === 'GRAPHIC_DESIGNER') setEditRol('EDITOR');
                          else if (pr.id === 'ACOMPANANTE_DEFAULT') setEditRol('ACOMPAÑANTE');
                        }}
                        className="btn-secondary"
                        style={{ fontSize: '10px', padding: '3px 7px', borderRadius: '4px' }}
                      >
                        {pr.icon} {pr.label}
                      </button>
                    ))}
                  </div>

                  <div style={{
                    border: '1px solid var(--border-strong)',
                    padding: '8px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    backgroundColor: 'var(--surface-input)'
                  }}>
                    {FORMATOS_DISPONIBLES.map((f) => (
                      <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                        <input
                          type="checkbox"
                          checked={editFormatos.includes(f.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditFormatos([...editFormatos, f.id]);
                            } else {
                              setEditFormatos(editFormatos.filter(x => x !== f.id));
                            }
                          }}
                        />
                        <span>{f.icon} <strong>{f.label}</strong></span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto' }}>{f.categoria}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="modal-footer" style={{ marginTop: '20px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setGestionarFormatosUser(null)}
                  disabled={guardandoFormatos}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={guardandoFormatos}>
                  {guardandoFormatos ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cambiar Contraseña */}
      {cambiarPassUser && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Cambiar Contraseña</h3>
              <button className="close-btn" onClick={() => {
                setCambiarPassUser(null);
                setNuevaContrasena('');
                setShowChangePassword(false);
              }}>&times;</button>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>
              Estás asignando una nueva contraseña para <strong>{cambiarPassUser.nombre}</strong>.
            </p>
            <form onSubmit={handleCambiarPassword} className="form">
              <div className="form-group">
                <label>Nueva Contraseña</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showChangePassword ? "text" : "password"}
                    value={nuevaContrasena}
                    onChange={(e) => setNuevaContrasena(e.target.value)}
                    placeholder="Ingrese nueva contraseña"
                    required
                    disabled={cambiandoPass}
                    style={{ paddingRight: '36px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowChangePassword(!showChangePassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      fontSize: '14px',
                      padding: 0
                    }}
                  >
                    {showChangePassword ? '👁️' : '🙈'}
                  </button>
                </div>
                {nuevaContrasena && (
                  <div style={{ marginTop: '6px', fontSize: '10.5px' }}>
                    Fuerza: <span style={{ fontWeight: '700', color: getPasswordStrength(nuevaContrasena).color }}>
                      {getPasswordStrength(nuevaContrasena).label}
                    </span>
                  </div>
                )}
              </div>
              <div className="modal-footer" style={{ marginTop: '20px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setCambiarPassUser(null);
                    setNuevaContrasena('');
                    setShowChangePassword(false);
                  }}
                  disabled={cambiandoPass}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={cambiandoPass}>
                  {cambiandoPass ? 'Actualizando...' : 'Actualizar Contraseña'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={showConfirmDelete}
        title="Eliminar Integrante de Equipo"
        message="¿Estás seguro de que deseas desactivar este usuario? Se enviará a la papelera y perderá el acceso temporalmente."
        confirmLabel="Desactivar"
        cancelLabel="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setShowConfirmDelete(false);
          setUsuarioAEliminar(null);
        }}
        variant="danger"
      />

      {/* Modal: Gestionar Marcas */}
      {gestionarMarcasUser && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Gestionar Marcas Permitidas</h3>
              <button className="close-btn" onClick={() => {
                setGestionarMarcasUser(null);
                setGestionarMarcasSeleccionadas([]);
              }}>&times;</button>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>
              Selecciona las marcas que <strong>{gestionarMarcasUser.nombre}</strong> puede visualizar y gestionar.
            </p>
            <form onSubmit={handleGuardarMarcasAsignadas} className="form">
              <div style={{
                maxHeight: '200px',
                overflowY: 'auto',
                border: '1px solid var(--border-strong)',
                padding: '8px',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                backgroundColor: 'var(--surface-input)',
                marginBottom: '16px'
              }}>
                {clientes.map((c) => (
                  <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    <input
                      type="checkbox"
                      checked={gestionarMarcasSeleccionadas.includes(c.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setGestionarMarcasSeleccionadas([...gestionarMarcasSeleccionadas, c.id]);
                        } else {
                          setGestionarMarcasSeleccionadas(gestionarMarcasSeleccionadas.filter(id => id !== c.id));
                        }
                      }}
                    />
                    {c.nombre}
                  </label>
                ))}
              </div>
              <div className="modal-footer" style={{ marginTop: '20px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setGestionarMarcasUser(null);
                    setGestionarMarcasSeleccionadas([]);
                  }}
                  disabled={guardandoMarcas}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={guardandoMarcas}>
                  {guardandoMarcas ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsuariosPage;
