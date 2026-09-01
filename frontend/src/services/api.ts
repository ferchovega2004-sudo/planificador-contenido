import { supabase, crearClienteRegistro } from './supabaseClient';

export type RolUsuario = 'ADMIN' | 'USER' | 'EDITOR' | 'ACOMPAÑANTE';

export type TipoContenido = 'REEL' | 'VIDEO' | 'FLYER' | 'CARRUSEL' | 'PAGINA_WEB';

export interface Usuario {
  id: number | string;
  username: string;
  nombre: string;
  rol: RolUsuario;
  formatosPermitidos?: TipoContenido[];
  activo?: boolean;
  createdAt?: string;
}

export interface Cliente {
  id: number;
  nombre: string;
  contenido?: string;
  createdAt?: string;
}

export interface Publicacion {
  id: number;
  clienteId: number;
  cliente: {
    id: number;
    nombre: string;
  };
  titulo: string;
  tipoContenido: TipoContenido;
  fechaProgramada: string;
  fechaEntrega?: string | null;
  fechaPublicacion?: string | null;
  estado: 'POR_GRABAR' | 'EDICION' | 'TERMINADO' | 'PUBLICADO';
  guion: string | null;
  driveUrl: string | null;
  notas: string | null;
  plataforma?: string | null;
  responsableId?: string | null;
  responsable?: Usuario | null;
  horaPublicacion?: string | null;
  miniaturaUrl?: string | null;
  createdAt?: string;
}

export const FORMATOS_DISPONIBLES: { id: TipoContenido; label: string; icon: string; categoria: string }[] = [
  { id: 'REEL', label: 'Reel (Vertical)', icon: '🎬', categoria: 'Audiovisual' },
  { id: 'VIDEO', label: 'Video (Largo / YouTube)', icon: '📹', categoria: 'Audiovisual' },
  { id: 'FLYER', label: 'Flyer / Post Estático', icon: '🖼️', categoria: 'Gráfico' },
  { id: 'CARRUSEL', label: 'Carrusel de Imágenes', icon: '📚', categoria: 'Gráfico' },
  { id: 'PAGINA_WEB', label: 'Página Web / Landing', icon: '🌐', categoria: 'Desarrollo Web' },
];

export const PRESETS_TRABAJO: { id: string; label: string; formatos: TipoContenido[]; icon: string; descripcion: string }[] = [
  {
    id: 'VIDEO_EDITOR',
    label: 'Editor de Video',
    icon: '🎥',
    formatos: ['REEL', 'VIDEO'],
    descripcion: 'Solo visualiza y gestiona Reels y Videos largos.'
  },
  {
    id: 'GRAPHIC_DESIGNER',
    label: 'Editor Gráfico / Diseñador',
    icon: '🎨',
    formatos: ['FLYER', 'CARRUSEL'],
    descripcion: 'Solo visualiza y gestiona Flyers y Carruseles.'
  },
  {
    id: 'ACOMPANANTE_DEFAULT',
    label: 'Acompañante de Marca',
    icon: '🤝',
    formatos: ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL'],
    descripcion: 'Visualiza todo el contenido de sus marcas excepto Páginas Web.'
  },
  {
    id: 'ALL_ACCESS',
    label: 'Acceso Total / Completo',
    icon: '⭐',
    formatos: ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'],
    descripcion: 'Acceso irrestricto a todos los formatos y tipos de trabajo.'
  }
];

export const getFormatosPermitidosParaUsuario = (usr?: Usuario | null): TipoContenido[] => {
  if (!usr) return ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'];
  if (usr.rol === 'ADMIN') return ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'];
  
  if (usr.formatosPermitidos && usr.formatosPermitidos.length > 0) {
    return usr.formatosPermitidos;
  }
  
  // Fallbacks según rol
  if (usr.rol === 'EDITOR') {
    return ['REEL', 'VIDEO'];
  }
  if (usr.rol === 'ACOMPAÑANTE') {
    return ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL'];
  }
  return ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'];
};

export const getFormatosDisponiblesParaUsuario = (usr?: Usuario | null) => {
  const permitidos = getFormatosPermitidosParaUsuario(usr);
  return FORMATOS_DISPONIBLES.filter(f => permitidos.includes(f.id));
};

export const getEtiquetaRolPersonalizada = (usr?: Usuario | null): string => {
  if (!usr) return 'Usuario';
  if (usr.rol === 'ADMIN') return 'Administrador';
  if (usr.rol === 'ACOMPAÑANTE') return 'Acompañante de Marca';
  
  const permitidos = getFormatosPermitidosParaUsuario(usr);
  const esSoloAudiovisual = permitidos.every(f => f === 'REEL' || f === 'VIDEO') && permitidos.length > 0;
  const esSoloGrafico = permitidos.every(f => f === 'FLYER' || f === 'CARRUSEL') && permitidos.length > 0;
  
  if (usr.rol === 'EDITOR') {
    if (esSoloGrafico) return 'Editor Gráfico';
    if (esSoloAudiovisual) return 'Editor de Video';
    return 'Editor de Contenido';
  }
  
  if (esSoloGrafico) return 'Diseñador Gráfico';
  if (esSoloAudiovisual) return 'Editor de Video';
  return 'Operativo';
};

export const api = {
  // 1. Autenticación & Usuarios
  async login(username: string, password: string): Promise<{ token: string; usuario: Usuario }> {
    const cleanUsername = username.toLowerCase().trim();
    const emailTransformado = cleanUsername.includes('@') 
      ? cleanUsername.replace('@', '_at_') + '@planificador.com'
      : `${cleanUsername}@planificador.com`;
    
    let authResult = await supabase.auth.signInWithPassword({
      email: emailTransformado,
      password,
    });

    // Si falla y el username ingresado contiene un '@', reintentar con el correo original tal cual (fallback para usuarios antiguos)
    if (authResult.error && cleanUsername.includes('@')) {
      const fallbackResult = await supabase.auth.signInWithPassword({
        email: cleanUsername,
        password,
      });
      if (!fallbackResult.error) {
        authResult = fallbackResult;
      }
    }

    if (authResult.error) {
      throw new Error(authResult.error.message || 'Error al iniciar sesión');
    }

    const { data } = authResult;

    // Buscar el perfil extendido en la tabla pública usuarios
    const { data: profile, error: profileError } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', data.user.id)
      .is('deletedAt', null)
      .maybeSingle();

    if (profileError && profileError.code !== 'PGRST116') {
      console.warn('Error al obtener perfil extendido:', profileError.message);
    }

    let formatosPermitidos: TipoContenido[] = profile?.formatosPermitidos || [];
    if (!formatosPermitidos || formatosPermitidos.length === 0) {
      if (profile?.rol === 'ADMIN' || profile?.rol === 'USER') {
        formatosPermitidos = ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'];
      } else if (profile?.rol === 'ACOMPAÑANTE') {
        formatosPermitidos = ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL'];
      } else if (profile?.rol === 'EDITOR') {
        formatosPermitidos = ['REEL', 'VIDEO'];
      } else {
        formatosPermitidos = ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'];
      }
    }

    const usuario: Usuario = {
      id: data.user.id,
      username: profile?.username || data.user.email || username,
      nombre: profile?.nombre || 'Miembro del Equipo',
      rol: (profile?.rol as any) || 'USER',
      formatosPermitidos,
      activo: profile?.activo === true,
    };

    localStorage.setItem('token', data.session?.access_token || '');
    localStorage.setItem('usuario', JSON.stringify(usuario));

    return {
      token: data.session?.access_token || '',
      usuario,
    };
  },

  async logout(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Error al cerrar sesión en Supabase:', err);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
    }
  },

  getUsuarioActual(): Usuario | null {
    const usr = localStorage.getItem('usuario');
    if (!usr) return null;
    try {
      return JSON.parse(usr);
    } catch {
      return null;
    }
  },

  /**
   * Valida la sesión activa directamente con Supabase Auth.
   * Si la sesión expiró o no existe, limpia los datos locales y retorna null.
   */
  async getSesionValida(): Promise<{ usuario: Usuario | null; token: string | null }> {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session || !session.user) {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        return { usuario: null, token: null };
      }

      // Actualizar token vigente
      localStorage.setItem('token', session.access_token);

      const perfil = await this.obtenerPerfilActual(session.user.id);
      if (!perfil) {
        const usrGuardado = this.getUsuarioActual();
        if (usrGuardado && usrGuardado.id === session.user.id) {
          return { usuario: usrGuardado, token: session.access_token };
        }
        await this.logout();
        return { usuario: null, token: null };
      }

      localStorage.setItem('usuario', JSON.stringify(perfil));
      return { usuario: perfil, token: session.access_token };
    } catch (err) {
      console.warn('Error validando sesión con Supabase:', err);
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      return { usuario: null, token: null };
    }
  },

  async registrarUsuario(data: Omit<Usuario, 'id'> & { password?: string }): Promise<Usuario> {
    const cleanUsername = data.username.toLowerCase().trim();
    const email = cleanUsername.includes('@')
      ? cleanUsername.replace('@', '_at_') + '@planificador.com'
      : `${cleanUsername}@planificador.com`;
    const password = data.password || 'Planificador123!';
    
    // Usar cliente sin persistencia de sesión para evitar que el Administrador sea deslogueado
    const registroClient = crearClienteRegistro();
    
    // Formatos por defecto si no vienen especificados
    const formatos = data.formatosPermitidos && data.formatosPermitidos.length > 0
      ? data.formatosPermitidos
      : (data.rol === 'EDITOR' ? ['REEL', 'VIDEO'] : (data.rol === 'ACOMPAÑANTE' ? ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL'] : ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB']));

    // Crear el usuario en Supabase Auth
    const { data: signUpData, error } = await registroClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          nombre: data.nombre,
          rol: data.rol,
          username: data.username,
        },
      },
    });

    if (error) {
      throw new Error(error.message || 'Error al registrar usuario en Supabase Auth');
    }

    if (!signUpData.user) {
      throw new Error('No se pudo crear el usuario.');
    }

    // Asegurar que el registro en public.usuarios guarde los formatos asignados
    await supabase
      .from('usuarios')
      .update({
        formatosPermitidos: formatos,
        updatedAt: new Date().toISOString()
      })
      .eq('id', signUpData.user.id);

    return {
      id: signUpData.user.id,
      username: data.username,
      nombre: data.nombre,
      rol: data.rol,
      formatosPermitidos: formatos as TipoContenido[],
    };
  },

  async getUsuarios(): Promise<Usuario[]> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .is('deletedAt', null)
      .order('nombre', { ascending: true });

    if (error) {
      throw new Error(error.message || 'Error al obtener usuarios');
    }

    return (data || []).map((u: any) => {
      let formatos = u.formatosPermitidos;
      if (!formatos || formatos.length === 0) {
        if (u.rol === 'EDITOR') formatos = ['REEL', 'VIDEO'];
        else if (u.rol === 'ACOMPAÑANTE') formatos = ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL'];
        else formatos = ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'];
      }
      return {
        id: u.id,
        username: u.username,
        nombre: u.nombre,
        rol: u.rol,
        formatosPermitidos: formatos,
        activo: u.activo === true,
        createdAt: u.createdAt,
      };
    });
  },

  async actualizarUsuario(
    id: number | string,
    data: {
      nombre?: string;
      username?: string;
      rol?: RolUsuario;
      formatosPermitidos?: TipoContenido[];
      activo?: boolean;
    }
  ): Promise<void> {
    const payload: any = {
      updatedAt: new Date().toISOString(),
    };
    if (data.nombre !== undefined) payload.nombre = data.nombre;
    if (data.username !== undefined) payload.username = data.username;
    if (data.rol !== undefined) payload.rol = data.rol;
    if (data.formatosPermitidos !== undefined) payload.formatosPermitidos = data.formatosPermitidos;
    if (data.activo !== undefined) payload.activo = data.activo;

    const { error } = await supabase
      .from('usuarios')
      .update(payload)
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Error al actualizar usuario');
    }

    // Si se actualizó el propio usuario actual, refrescar localStorage
    const current = this.getUsuarioActual();
    if (current && current.id === id) {
      const updatedUser: Usuario = {
        ...current,
        ...data,
      };
      localStorage.setItem('usuario', JSON.stringify(updatedUser));
    }
  },

  async actualizarFormatosPermitidos(id: number | string, formatos: TipoContenido[]): Promise<void> {
    await this.actualizarUsuario(id, { formatosPermitidos: formatos });
  },

  async deleteUsuario(id: number | string): Promise<void> {
    const { error } = await supabase
      .from('usuarios')
      .update({ deletedAt: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Error al eliminar usuario');
    }
  },

  async getUsuariosEliminados(): Promise<Usuario[]> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .not('deletedAt', 'is', null)
      .order('nombre', { ascending: true });

    if (error) {
      throw new Error(error.message || 'Error al obtener usuarios eliminados');
    }

    return (data || []).map((u: any) => ({
      id: u.id,
      username: u.username,
      nombre: u.nombre,
      rol: u.rol,
      formatosPermitidos: u.formatosPermitidos || [],
      activo: u.activo === true,
      createdAt: u.createdAt,
    }));
  },

  async restaurarUsuario(id: number | string): Promise<void> {
    const { error } = await supabase
      .from('usuarios')
      .update({ deletedAt: null })
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Error al restaurar usuario');
    }
  },

  async cambiarPassword(usuarioId: number | string, nuevaContrasena: string): Promise<void> {
    const currentUsr = this.getUsuarioActual();
    if (!currentUsr) {
      throw new Error('No hay sesión de usuario activa.');
    }

    if (currentUsr.id === usuarioId) {
      const { error } = await supabase.auth.updateUser({
        password: nuevaContrasena,
      });
      if (error) {
        throw new Error(error.message || 'Error al cambiar contraseña');
      }
    } else {
      if (currentUsr.rol !== 'ADMIN') {
        throw new Error('Por seguridad, solo los administradores pueden cambiar contraseñas de otros usuarios.');
      }

      const { error } = await supabase.rpc('admin_cambiar_password', {
        target_user_id: usuarioId,
        nueva_contrasena: nuevaContrasena
      });

      if (error) {
        throw new Error(error.message || 'Error al cambiar la contraseña del usuario.');
      }
    }
  },

  // 2. Clientes (Marcas)
  async getClientes(): Promise<Cliente[]> {
    const usr = this.getUsuarioActual();

    let query = supabase
      .from('clientes')
      .select('*')
      .is('deletedAt', null);

    if (usr && usr.rol === 'ACOMPAÑANTE') {
      const marcasPermitidas = await this.getMarcasPermitidasPorUsuario(usr.id);
      if (marcasPermitidas.length === 0) {
        return [];
      }
      query = query.in('id', marcasPermitidas);
    }

    const { data, error } = await query.order('nombre', { ascending: true });

    if (error) {
      throw new Error(error.message || 'Error al obtener marcas');
    }

    return (data || []).map((c: any) => ({
      id: c.id,
      nombre: c.nombre,
      contenido: c.contenido,
      createdAt: c.createdAt,
    }));
  },

  async getClienteById(id: number): Promise<Cliente> {
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('id', id)
      .is('deletedAt', null)
      .single();

    if (error) {
      throw new Error(error.message || 'Error al obtener marca');
    }

    return {
      id: data.id,
      nombre: data.nombre,
      contenido: data.contenido,
      createdAt: data.createdAt,
    };
  },

  async createCliente(dataOrNombre: { nombre: string; contenido?: string } | string, contenidoArg?: string): Promise<Cliente> {
    const data = typeof dataOrNombre === 'string' ? { nombre: dataOrNombre, contenido: contenidoArg } : dataOrNombre;
    const { data: resData, error } = await supabase
      .from('clientes')
      .insert([{ nombre: data.nombre, contenido: data.contenido }])
      .select()
      .single();

    if (error) {
      throw new Error(error.message || 'Error al crear marca');
    }

    return {
      id: resData.id,
      nombre: resData.nombre,
      contenido: resData.contenido,
      createdAt: resData.createdAt,
    };
  },

  async updateCliente(id: number, dataOrNombre: { nombre: string; contenido?: string } | string, contenidoArg?: string): Promise<Cliente> {
    const data = typeof dataOrNombre === 'string' ? { nombre: dataOrNombre, contenido: contenidoArg } : dataOrNombre;
    const { data: resData, error } = await supabase
      .from('clientes')
      .update({ nombre: data.nombre, contenido: data.contenido, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message || 'Error al actualizar marca');
    }

    return {
      id: resData.id,
      nombre: resData.nombre,
      contenido: resData.contenido,
      createdAt: resData.createdAt,
    };
  },

  async deleteCliente(id: number): Promise<void> {
    const { error } = await supabase
      .from('clientes')
      .update({ deletedAt: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Error al eliminar marca');
    }
  },

  async getClientesEliminados(): Promise<Cliente[]> {
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .not('deletedAt', 'is', null)
      .order('nombre', { ascending: true });

    if (error) {
      throw new Error(error.message || 'Error al obtener marcas eliminadas');
    }

    return (data || []).map((c: any) => ({
      id: c.id,
      nombre: c.nombre,
      contenido: c.contenido,
      createdAt: c.createdAt,
    }));
  },

  async restaurarCliente(id: number): Promise<void> {
    const { error } = await supabase
      .from('clientes')
      .update({ deletedAt: null })
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Error al restaurar marca');
    }
  },

  // 3. Publicaciones (Tareas & Calendario & Kanban)
  async getPublicaciones(filtros?: {
    clienteId?: number;
    fechaInicio?: string;
    fechaFin?: string;
    tipoContenido?: TipoContenido;
  }): Promise<Publicacion[]> {
    const usr = this.getUsuarioActual();
    let query = supabase
      .from('publicaciones')
      .select('*, cliente:clientes(id, nombre), responsable:usuarios(id, username, nombre, rol)')
      .is('deletedAt', null);

    // 1. Filtrado por marcas según rol / asociaciones
    if (usr && usr.rol === 'ACOMPAÑANTE') {
      const marcasPermitidas = await this.getMarcasPermitidasPorUsuario(usr.id);
      if (marcasPermitidas.length === 0) {
        return [];
      }
      query = query.in('clienteId', marcasPermitidas);
    }

    // 2. Filtrado por formatos de contenido permitidos para el usuario
    if (usr && usr.rol !== 'ADMIN') {
      const formatos = getFormatosPermitidosParaUsuario(usr);
      query = query.in('tipoContenido', formatos);
    }

    if (filtros) {
      if (filtros.clienteId) {
        query = query.eq('clienteId', filtros.clienteId);
      }
      if (filtros.tipoContenido) {
        query = query.eq('tipoContenido', filtros.tipoContenido);
      }
      if (filtros.fechaInicio) {
        query = query.gte('fechaProgramada', filtros.fechaInicio);
      }
      if (filtros.fechaFin) {
        query = query.lte('fechaProgramada', filtros.fechaFin);
      }
    }

    const { data, error } = await query.order('fechaProgramada', { ascending: true });

    if (error) {
      throw new Error(error.message || 'Error al obtener publicaciones');
    }

    return (data || []).map((p: any) => ({
      id: p.id,
      clienteId: p.clienteId,
      cliente: p.cliente ? {
        id: p.cliente.id,
        nombre: p.cliente.nombre,
      } : { id: 0, nombre: 'Marca Desconocida' },
      titulo: p.titulo,
      tipoContenido: (p.tipoContenido as TipoContenido) || 'REEL',
      fechaProgramada: p.fechaProgramada,
      fechaEntrega: p.fechaEntrega,
      fechaPublicacion: p.fechaPublicacion,
      estado: p.estado,
      guion: p.guion,
      driveUrl: p.driveUrl,
      notas: p.notas,
      plataforma: p.plataforma,
      responsableId: p.responsableId,
      responsable: p.responsable ? {
        id: p.responsable.id,
        username: p.responsable.username,
        nombre: p.responsable.nombre,
        rol: p.responsable.rol
      } : null,
      horaPublicacion: p.horaPublicacion,
      miniaturaUrl: p.miniaturaUrl,
      createdAt: p.createdAt,
    }));
  },

  async createPublicacion(data: {
    clienteId: number;
    titulo: string;
    tipoContenido?: TipoContenido;
    fechaProgramada: string;
    fechaEntrega?: string | null;
    fechaPublicacion?: string | null;
    estado?: string;
    guion?: string;
    driveUrl?: string;
    notas?: string;
    plataforma?: string | null;
    responsableId?: string | null;
    horaPublicacion?: string | null;
    miniaturaUrl?: string | null;
  }): Promise<Publicacion> {
    const payload = {
      ...data,
      tipoContenido: data.tipoContenido || 'REEL'
    };

    const { data: resData, error } = await supabase
      .from('publicaciones')
      .insert([payload])
      .select('*, cliente:clientes(id, nombre), responsable:usuarios(id, username, nombre, rol)')
      .single();

    if (error) {
      throw new Error(error.message || 'Error al crear publicación');
    }

    return {
      id: resData.id,
      clienteId: resData.clienteId,
      cliente: resData.cliente ? {
        id: resData.cliente.id,
        nombre: resData.cliente.nombre,
      } : { id: 0, nombre: 'Marca Desconocida' },
      titulo: resData.titulo,
      tipoContenido: (resData.tipoContenido as TipoContenido) || 'REEL',
      fechaProgramada: resData.fechaProgramada,
      fechaEntrega: resData.fechaEntrega,
      fechaPublicacion: resData.fechaPublicacion,
      estado: resData.estado,
      guion: resData.guion,
      driveUrl: resData.driveUrl,
      notas: resData.notas,
      plataforma: resData.plataforma,
      responsableId: resData.responsableId,
      responsable: resData.responsable ? {
        id: resData.responsable.id,
        username: resData.responsable.username,
        nombre: resData.responsable.nombre,
        rol: resData.responsable.rol
      } : null,
      horaPublicacion: resData.horaPublicacion,
      miniaturaUrl: resData.miniaturaUrl,
      createdAt: resData.createdAt,
    };
  },

  async updatePublicacion(
    id: number,
    data: Partial<Omit<Publicacion, 'id' | 'cliente' | 'clienteId'>> & {
      clienteId?: number;
      tipoContenido?: TipoContenido;
    }
  ): Promise<Publicacion> {
    const { data: resData, error } = await supabase
      .from('publicaciones')
      .update({ ...data, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .select('*, cliente:clientes(id, nombre), responsable:usuarios(id, username, nombre, rol)')
      .single();

    if (error) {
      throw new Error(error.message || 'Error al actualizar publicación');
    }

    return {
      id: resData.id,
      clienteId: resData.clienteId,
      cliente: resData.cliente ? {
        id: resData.cliente.id,
        nombre: resData.cliente.nombre,
      } : { id: 0, nombre: 'Marca Desconocida' },
      titulo: resData.titulo,
      tipoContenido: (resData.tipoContenido as TipoContenido) || 'REEL',
      fechaProgramada: resData.fechaProgramada,
      fechaEntrega: resData.fechaEntrega,
      fechaPublicacion: resData.fechaPublicacion,
      estado: resData.estado,
      guion: resData.guion,
      driveUrl: resData.driveUrl,
      notas: resData.notas,
      plataforma: resData.plataforma,
      responsableId: resData.responsableId,
      responsable: resData.responsable ? {
        id: resData.responsable.id,
        username: resData.responsable.username,
        nombre: resData.responsable.nombre,
        rol: resData.responsable.rol
      } : null,
      horaPublicacion: resData.horaPublicacion,
      miniaturaUrl: resData.miniaturaUrl,
      createdAt: resData.createdAt,
    };
  },

  async deletePublicacion(id: number): Promise<void> {
    const { error } = await supabase
      .from('publicaciones')
      .update({ deletedAt: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Error al eliminar publicación');
    }
  },

  // 4. Reportes PDF (Deshabilitado en esta arquitectura sin servidor, redirigido a vista de impresión local)
  async generarReportePdf(filtros: {
    clienteId?: number;
    fechaInicio?: string;
    fechaFin?: string;
  }): Promise<Blob> {
    throw new Error(
      'La generación de PDF por servidor está deshabilitada en el modo "Solo Supabase". Por favor, utiliza el botón "Vista de Impresión / PDF Web" para generar el documento de forma directa y limpia en tu navegador.'
    );
  },

  // 5. Métodos de Relaciones de Marcas para Acompañante
  async getAsociacionesUsuarioClientes(): Promise<{ usuarioId: string; clienteId: number; clienteNombre: string }[]> {
    const { data, error } = await supabase
      .from('usuario_clientes')
      .select('usuarioId, clienteId, clientes:clientes(nombre)');
    
    if (error) {
      throw new Error(error.message || 'Error al obtener marcas de usuarios');
    }
    
    return (data || []).map((x: any) => ({
      usuarioId: x.usuarioId,
      clienteId: x.clienteId,
      clienteNombre: x.clientes?.nombre || 'Marca Desconocida'
    }));
  },

  async getMarcasPermitidasPorUsuario(usuarioId: string | number): Promise<number[]> {
    const { data, error } = await supabase
      .from('usuario_clientes')
      .select('clienteId')
      .eq('usuarioId', usuarioId);
    
    if (error) {
      throw new Error(error.message || 'Error al obtener marcas permitidas');
    }
    
    return (data || []).map((x: any) => x.clienteId);
  },

  async asignarMarcasAUsuario(usuarioId: string | number, clienteIds: number[]): Promise<void> {
    const { error: deleteError } = await supabase
      .from('usuario_clientes')
      .delete()
      .eq('usuarioId', usuarioId);
    
    if (deleteError) {
      throw new Error(deleteError.message || 'Error al limpiar marcas asignadas');
    }
    
    if (clienteIds.length === 0) return;
    
    const inserts = clienteIds.map(cid => ({
      usuarioId,
      clienteId: cid
    }));
    
    const { error: insertError } = await supabase
      .from('usuario_clientes')
      .insert(inserts);
    
    if (insertError) {
      throw new Error(insertError.message || 'Error al asignar marcas');
    }
  },

  async toggleAccesoUsuario(id: string | number, activo: boolean): Promise<void> {
    const { error } = await supabase
      .from('usuarios')
      .update({ activo, updatedAt: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Error al cambiar estado de acceso');
    }
  },

  async obtenerPerfilActual(id: string | number): Promise<Usuario | null> {
    const { data: profile, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .is('deletedAt', null)
      .maybeSingle();

    if (error || !profile) {
      return null;
    }

    let formatos = profile.formatosPermitidos;
    if (!formatos || formatos.length === 0) {
      if (profile.rol === 'EDITOR') formatos = ['REEL', 'VIDEO'];
      else if (profile.rol === 'ACOMPAÑANTE') formatos = ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL'];
      else formatos = ['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'];
    }

    return {
      id: profile.id,
      username: profile.username,
      nombre: profile.nombre || 'Miembro del Equipo',
      rol: profile.rol as any,
      formatosPermitidos: formatos,
      activo: profile.activo === true,
    };
  },
};
