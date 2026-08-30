import React from 'react';

interface SocialPreviewProps {
  plataforma: string;
  titulo: string;
  miniaturaUrl: string | null;
  clienteNombre?: string;
}

const SocialPreview: React.FC<SocialPreviewProps> = ({
  plataforma,
  titulo,
  miniaturaUrl,
  clienteNombre = 'Marca'
}) => {
  // Limpiar el título para la visualización del feed
  const captionText = titulo || 'Sin título de publicación';
  
  // Determinar qué interfaz renderizar
  const isTikTok = plataforma === 'TIKTOK';
  const isInstagram = plataforma === 'INSTAGRAM';
  const isYouTube = plataforma === 'YOUTUBE';
  
  // Nombre de usuario formateado
  const username = clienteNombre.toLowerCase().replace(/\s+/g, '_');

  return (
    <div className="phone-container" style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '10px 0',
      fontFamily: 'Outfit, sans-serif'
    }}>
      {/* Mockup del teléfono física */}
      <div className="phone-mockup" style={{
        width: '280px',
        height: '520px',
        borderRadius: '36px',
        border: '10px solid #1e293b',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 25px rgba(99, 102, 241, 0.15)',
        backgroundColor: '#000000',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        userSelect: 'none'
      }}>
        {/* Notch superior (cámara y altavoz) */}
        <div className="phone-notch" style={{
          position: 'absolute',
          top: '0',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '120px',
          height: '18px',
          backgroundColor: '#1e293b',
          borderBottomLeftRadius: '12px',
          borderBottomRightRadius: '12px',
          zIndex: 100,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {/* Altavoz fino */}
          <div style={{ width: '40px', height: '3px', backgroundColor: '#334155', borderRadius: '2px', marginBottom: '2px' }} />
          {/* Lente cámara */}
          <div style={{ width: '6px', height: '6px', backgroundColor: '#0f172a', borderRadius: '50%', marginLeft: '10px', marginBottom: '2px' }} />
        </div>

        {/* Fondo: Imagen o degradado neón */}
        <div className="phone-screen-bg" style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1
        }}>
          {miniaturaUrl && miniaturaUrl.startsWith('http') ? (
            <img 
              src={miniaturaUrl} 
              alt="Fondo de Previsualización" 
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          ) : (
            /* Fondo Cyber-Neón por defecto */
            <div style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(225deg, #140b2b 0%, #050409 50%, #0c1c38 100%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '20px',
              textAlign: 'center',
              boxSizing: 'border-box'
            }}>
              {/* Esferas de luz neón detrás */}
              <div style={{
                position: 'absolute',
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                backgroundColor: 'rgba(192, 132, 252, 0.1)',
                filter: 'blur(30px)',
                top: '10%'
              }} />
              <div style={{
                position: 'absolute',
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                filter: 'blur(30px)',
                bottom: '10%'
              }} />

              {/* Icono grande */}
              <div style={{
                fontSize: '44px',
                filter: 'drop-shadow(0 0 10px rgba(192, 132, 252, 0.6))',
                marginBottom: '10px'
              }}>
                {isTikTok && '🎵'}
                {isInstagram && '📸'}
                {isYouTube && '📺'}
                {!isTikTok && !isInstagram && !isYouTube && '📱'}
              </div>
              <span style={{
                fontSize: '11px',
                fontWeight: '800',
                color: 'var(--neon-cyan)',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                marginBottom: '8px'
              }}>
                {plataforma || 'Navegador Web'}
              </span>
              <p style={{
                fontSize: '10px',
                color: 'var(--text-muted)',
                margin: 0,
                lineHeight: '1.4'
              }}>
                Agrega un enlace de imagen en "Enlace de Publicación Final" para ver la portada aquí.
              </p>
            </div>
          )}
        </div>

        {/* Gradiente oscuro inferior para legibilidad de textos */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '180px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0) 100%)',
          zIndex: 2,
          pointerEvents: 'none'
        }} />

        {/* ========================================================
            INTERFAZ TIKTOK
            ======================================================== */}
        {isTikTok && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '40px 16px 20px 16px',
            boxSizing: 'border-box',
            color: '#ffffff'
          }}>
            {/* Header TikTok */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', fontSize: '11px', fontWeight: '800', opacity: 0.8 }}>
              <span style={{ borderBottom: '2px solid #ffffff', paddingBottom: '3px' }}>Para ti</span>
              <span style={{ color: '#cccccc' }}>Siguiendo</span>
            </div>

            {/* Parte inferior y lateral */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              {/* Información del Post */}
              <div style={{ flex: 1, paddingRight: '8px', minWidth: 0 }}>
                <span style={{ fontWeight: '800', fontSize: '12.5px', display: 'block', marginBottom: '6px' }}>
                  @{username}
                </span>
                <p style={{
                  margin: 0,
                  fontSize: '10px',
                  lineHeight: '1.4',
                  maxHeight: '56px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 4,
                  WebkitBoxOrient: 'vertical'
                }}>
                  {captionText} <strong style={{ color: '#22d3ee' }}>#marketing #viral #gara</strong>
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '9px', opacity: 0.9 }}>
                  <span>🎵</span>
                  <div style={{ width: '120px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    Sonido original - {clienteNombre}
                  </div>
                </div>
              </div>

              {/* Botones de acción laterales */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '14px',
                paddingBottom: '4px'
              }}>
                {/* Avatar creador */}
                <div style={{ position: 'relative', marginBottom: '4px' }}>
                  <div style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    border: '1.5px solid #ffffff',
                    background: 'linear-gradient(135deg, #a855f7 0%, #6366f1 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '800',
                    fontSize: '11px'
                  }}>
                    {clienteNombre.substring(0, 2).toUpperCase()}
                  </div>
                  <span style={{
                    position: 'absolute',
                    bottom: '-4px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    borderRadius: '50%',
                    width: '12px',
                    height: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '8px',
                    fontWeight: 'bold',
                    border: '1px solid #ffffff'
                  }}>+</span>
                </div>

                {/* Like */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px', color: '#ff66b2', filter: 'drop-shadow(0 0 4px rgba(255, 102, 178, 0.4))' }}>❤️</span>
                  <span style={{ fontSize: '8px', fontWeight: '800' }}>48.2K</span>
                </div>

                {/* Comentarios */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px' }}>💬</span>
                  <span style={{ fontSize: '8px', fontWeight: '800' }}>1,204</span>
                </div>

                {/* Guardado */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px', color: '#eab308' }}>⭐</span>
                  <span style={{ fontSize: '8px', fontWeight: '800' }}>8,956</span>
                </div>

                {/* Disco Vinilo girando */}
                <div className="spinning-disc" style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: '#1e293b',
                  border: '4px solid #334155',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  animation: 'spin 4s linear infinite',
                  marginTop: '6px',
                  boxShadow: '0 0 6px rgba(0,0,0,0.5)'
                }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ffffff' }} />
                </div>
              </div>
            </div>
            
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        )}

        {/* ========================================================
            INTERFAZ INSTAGRAM REELS
            ======================================================== */}
        {isInstagram && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '40px 16px 20px 16px',
            boxSizing: 'border-box',
            color: '#ffffff'
          }}>
            {/* Header Reels */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ fontWeight: '800', fontSize: '15px', letterSpacing: '-0.3px' }}>Reels</span>
              <span style={{ fontSize: '18px' }}>📷</span>
            </div>

            {/* Contenido inferior */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div style={{ flex: 1, paddingRight: '12px', minWidth: 0 }}>
                {/* Perfil del Cliente */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <div style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.4)',
                    background: 'linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '800',
                    fontSize: '9px'
                  }}>
                    {clienteNombre.substring(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontWeight: '800', fontSize: '11px' }}>{username}</span>
                  <span style={{
                    fontSize: '8px',
                    fontWeight: '800',
                    border: '1px solid #ffffff',
                    borderRadius: '4px',
                    padding: '1px 5px',
                    textTransform: 'uppercase'
                  }}>Seguir</span>
                </div>

                {/* Copete */}
                <p style={{
                  margin: 0,
                  fontSize: '10px',
                  lineHeight: '1.4',
                  maxHeight: '42px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical'
                }}>
                  {captionText}
                </p>

                {/* Audio */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '9px', opacity: 0.8 }}>
                  <span>🎵</span>
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '130px' }}>
                    {username} • Audio original
                  </span>
                </div>
              </div>

              {/* Iconos de acción */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                {/* Corazón */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px' }}>❤️</span>
                  <span style={{ fontSize: '8px' }}>24.7K</span>
                </div>
                {/* Comentarios */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px' }}>💬</span>
                  <span style={{ fontSize: '8px' }}>435</span>
                </div>
                {/* Avion de papel */}
                <div>
                  <span style={{ fontSize: '18px' }}>↗️</span>
                </div>
                {/* Menu */}
                <div>
                  <span style={{ fontSize: '14px', fontWeight: 'bold' }}>•••</span>
                </div>
                {/* Miniatura cuadrada de audio */}
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '4px',
                  border: '1.5px solid #ffffff',
                  background: 'rgba(255,255,255,0.2)'
                }} />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            INTERFAZ YOUTUBE SHORTS
            ======================================================== */}
        {isYouTube && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '40px 12px 20px 12px',
            boxSizing: 'border-box',
            color: '#ffffff'
          }}>
            {/* Header Shorts */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '800', fontSize: '13px' }}>
                <span style={{ color: '#ff0000', fontSize: '14px' }}>▶️</span>
                <span>Shorts</span>
              </div>
              <span style={{ fontSize: '16px' }}>🔍</span>
            </div>

            {/* Contenido inferior */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div style={{ flex: 1, paddingRight: '12px', minWidth: 0 }}>
                {/* Perfil */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <div style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    backgroundColor: '#ff0000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '800',
                    fontSize: '9px'
                  }}>
                    {clienteNombre.substring(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontWeight: '800', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '90px' }}>
                    @{username}
                  </span>
                  <span style={{
                    fontSize: '8px',
                    fontWeight: '800',
                    backgroundColor: '#ffffff',
                    color: '#000000',
                    borderRadius: '12px',
                    padding: '2px 8px',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap'
                  }}>Suscribirse</span>
                </div>

                {/* Título */}
                <p style={{
                  margin: 0,
                  fontSize: '10.5px',
                  fontWeight: '700',
                  lineHeight: '1.4',
                  maxHeight: '42px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical'
                }}>
                  {captionText}
                </p>
              </div>

              {/* Botones de acción laterales */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                {/* Me Gusta */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px' }}>👍</span>
                  <span style={{ fontSize: '8px' }}>12K</span>
                </div>
                {/* No me Gusta */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px' }}>👎</span>
                  <span style={{ fontSize: '8px' }}>Dislike</span>
                </div>
                {/* Comentarios */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '20px' }}>💬</span>
                  <span style={{ fontSize: '8px' }}>198</span>
                </div>
                {/* Compartir */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '18px' }}>↩️</span>
                  <span style={{ fontSize: '8px' }}>Compartir</span>
                </div>
                {/* Remix */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '18px' }}>🌀</span>
                  <span style={{ fontSize: '8px' }}>Remix</span>
                </div>
                {/* Sound */}
                <div style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '4px',
                  border: '1.5px solid #ffffff',
                  background: 'rgba(0,0,0,0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px'
                }}>
                  🎼
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            OTRO / VISTA POR DEFECTO
            ======================================================== */}
        {!isTikTok && !isInstagram && !isYouTube && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '40px 16px 20px 16px',
            boxSizing: 'border-box',
            color: '#ffffff'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ fontWeight: '800', fontSize: '12px', letterSpacing: '0.5px' }}>PREVISUALIZADOR</span>
              <span style={{ fontSize: '11px', color: 'var(--neon-cyan)', fontWeight: '800' }}>WEB</span>
            </div>

            {/* Contenido inferior */}
            <div style={{ width: '100%' }}>
              <div style={{
                background: 'rgba(11, 10, 20, 0.65)',
                border: '1px solid rgba(192, 132, 252, 0.25)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px',
                padding: '12px',
                boxSizing: 'border-box',
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
              }}>
                <span style={{
                  fontSize: '8px',
                  fontWeight: '800',
                  color: 'var(--neon-cyan)',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  display: 'block',
                  marginBottom: '4px'
                }}>
                  {clienteNombre}
                </span>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '11.5px', fontWeight: '800', color: '#ffffff' }}>
                  {titulo}
                </h4>
                <p style={{ margin: 0, fontSize: '9.5px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  Previsualización genérica para otras plataformas o visualización web.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialPreview;
