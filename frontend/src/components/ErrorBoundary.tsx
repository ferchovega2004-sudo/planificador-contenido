import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[ErrorBoundary] Error no capturado en la aplicación:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleHardReset = async (): Promise<void> => {
    try {
      // Limpiar almacenamiento local
      const tema = localStorage.getItem('tema');
      localStorage.clear();
      if (tema) localStorage.setItem('tema', tema);
      sessionStorage.clear();

      // Desregistrar Service Workers
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
          await registration.unregister();
        }
      }

      // Vaciar cachés del navegador
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        for (const name of cacheNames) {
          await caches.delete(name);
        }
      }
    } catch (e) {
      console.warn('Error durante el restablecimiento:', e);
    } finally {
      window.location.href = '/';
    }
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            width: '100vw',
            background: 'var(--surface-base)',
            color: 'var(--text-primary)',
            fontFamily: 'Outfit, sans-serif',
            padding: '20px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              width: '100%',
              backgroundColor: 'var(--surface-card)',
              border: '1px solid var(--border-strong)',
              borderRadius: '16px',
              padding: '36px',
              boxShadow: 'none',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgb(var(--danger-rgb) / 0.12)',
                border: '1px solid rgb(var(--danger-rgb) / 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                fontSize: '28px',
              }}
            >
              ⚠️
            </div>

            <div>
              <h2
                style={{
                  margin: '0 0 8px 0',
                  fontSize: '22px',
                  fontWeight: 800,
                  letterSpacing: '-0.5px',
                  color: 'var(--text-primary)',
                }}
              >
                Inconveniente al Cargar la Interfaz
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: '13px',
                  color: 'var(--text-muted)',
                  lineHeight: '1.5',
                }}
              >
                Ocurrió un error inesperado al renderizar la vista. No te preocupes, tus datos en la nube están seguros.
              </p>
            </div>

            {this.state.error && (
              <div
                style={{
                  backgroundColor: 'var(--surface-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  fontSize: '12px',
                  color: 'var(--danger)',
                  fontFamily: 'monospace',
                  textAlign: 'left',
                  overflowX: 'auto',
                  maxHeight: '100px',
                }}
              >
                {this.state.error.message || String(this.state.error)}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                gap: '12px',
                flexDirection: 'column',
                marginTop: '8px',
              }}
            >
              <button
                type="button"
                onClick={this.handleReload}
                style={{
                  padding: '12px 20px',
                  backgroundColor: 'rgb(var(--accent-rgb) / 0.15)',
                  border: '1px solid var(--accent)',
                  color: 'var(--accent)',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  letterSpacing: '0.5px',
                }}
              >
                🔄 Recargar Aplicación
              </button>

              <button
                type="button"
                onClick={this.handleHardReset}
                style={{
                  padding: '12px 20px',
                  backgroundColor: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                🧹 Limpiar Caché y Restablecer Sesión
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
