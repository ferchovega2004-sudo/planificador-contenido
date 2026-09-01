# Regla de Arquitectura Modular y Prevención de Monolitos

## 1. Estructura de Directorios Estricta
- **Raíz del Proyecto**: No almacenar scripts SQL sueltos, archivos temporales ni documentación secundaria en la raíz.
  - Scripts SQL y Migraciones: `database/migrations/`
  - Documentación técnica y guías: `docs/`
  - Archivos históricos o legados: `legacy/`
  - Código fuente frontend: `frontend/src/`

## 2. Jerarquía de Capas en Frontend (`frontend/src/`)
- `types/`: Definición de interfaces y tipos TypeScript segregados por dominio (`cliente.types.ts`, `publicacion.types.ts`, `usuario.types.ts`, `comun.types.ts`). Nunca acoplar tipos dentro de archivos de servicios.
- `constants/`: Catálogos estáticos, presets y configuraciones inmutables (`formatos.ts`, `roles.ts`).
- `services/`: Clientes de API y consultas a base de datos divididos por entidad/dominio (`auth.service.ts`, `clientes.service.ts`, `publicaciones.service.ts`, etc.).
- `context/`: Estados globales con Context API (Auth, Notificaciones, Temas).
- `hooks/`: Custom hooks con lógica de negocio y estado reactivo (Drag & Drop, matrices de fechas, parseos).
- `pages/`: Vistas completas de pantalla (`Dashboard/`, `Calendario/`, `Kanban/`, `Clientes/`, `Usuarios/`, `Reportes/`, `Auth/`). Deben limitarse a orquestar componentes y consumir hooks.
- `components/ui/`: Componentes atómicos y reutilizables (`ConfirmDialog`, `ContextMenu`, `EmptyState`, `SearchInput`, `RadialTimePicker`).
- `components/layout/`: Estructura base (`Sidebar`, `Header`, `AppLayout`).
- `components/[dominio]/`: Subcomponentes especializados (ej. pestañas del modal de publicación en `components/publicaciones/`).

## 3. Límites y Prevención de Monolitos
- **Límite de tamaño**: Ningún componente React debe superar las 400 líneas de código. Si un componente crece por encima de este umbral, debe dividirse obligatoriamente en subcomponentes o extraer su lógica a un custom hook.
- **Responsabilidad Única (SRP)**: Separar siempre la vista (JSX/CSS) de la lógica de negocio y acceso a datos.
- **Evitar Mega-Servicios**: No crear un único archivo `api.ts` con todos los métodos del sistema; utilizar servicios modulares por entidad.
