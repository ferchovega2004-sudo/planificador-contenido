import React, { useEffect, useRef } from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  options: {
    label: string;
    onClick?: () => void;
    className?: string;
    divider?: boolean;
    disabled?: boolean;
    subMenu?: {
      label: string;
      onClick: () => void;
    }[];
  }[];
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onClose, options }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        top: `${y}px`,
        left: `${x}px`,
        zIndex: 9999,
        minWidth: '190px',
        backgroundColor: 'var(--surface-card)',
        border: '1px solid var(--border-strong)',
        borderRadius: '6px',
        boxShadow: 'var(--shadow-md)',
        padding: '4px 0',
        fontFamily: 'Outfit, sans-serif',
        fontSize: '13px',
        userSelect: 'none'
      }}
    >
      {options.map((opt, idx) => (
        <div key={idx}>
          {opt.divider && <div style={{ height: '1px', backgroundColor: 'var(--surface-hover)', margin: '4px 0' }} />}
          {opt.subMenu ? (
            <div className="context-menu-item submenu-parent" style={{ position: 'relative' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 14px',
                  color: opt.disabled ? 'var(--text-muted)' : 'var(--text-primary)',
                  cursor: opt.disabled ? 'not-allowed' : 'pointer',
                  fontWeight: 500
                }}
              >
                <span>{opt.label}</span>
                <span style={{ fontSize: '9px', opacity: 0.7 }}>&gt;</span>
              </div>
              {!opt.disabled && (
                <div
                  className="submenu"
                  style={{
                    position: 'absolute',
                    left: '100%',
                    top: '0',
                    backgroundColor: 'var(--surface-card)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '6px',
                    minWidth: '150px',
                    boxShadow: 'var(--shadow-md)',
                    display: 'none',
                    padding: '4px 0'
                  }}
                >
                  {opt.subMenu.map((sub, sIdx) => (
                    <div
                      key={sIdx}
                      className="context-menu-item"
                      onClick={() => {
                        sub.onClick();
                        onClose();
                      }}
                      style={{
                        padding: '8px 14px',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {sub.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div
              className={`context-menu-item ${opt.className || ''}`}
              onClick={() => {
                if (!opt.disabled && opt.onClick) {
                  opt.onClick();
                  onClose();
                }
              }}
              style={{
                padding: '8px 14px',
                color: opt.disabled ? 'var(--text-muted)' : opt.className === 'delete' ? 'var(--danger)' : 'var(--text-primary)',
                cursor: opt.disabled ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s ease',
                fontWeight: 500
              }}
            >
              {opt.label}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ContextMenu;
