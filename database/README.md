# Base de Datos y Migraciones — Planificador de Contenido

Este directorio contiene los scripts SQL y migraciones de **Supabase (PostgreSQL)** para el esquema de base de datos.

## Orden de Ejecución de Migraciones

1. `migrations/01_schema_supabase_planificador.sql`: Esquema base (tablas `clientes`, `publicaciones`, `comentarios`, triggers de actualización y RLS).
2. `migrations/02_schema_supabase_acceso.sql`: Tabla `usuarios` y sistema de acceso/roles base (`ADMIN`, `USER`).
3. `migrations/03_schema_supabase_mejoras.sql`: Índices optimizados, campos adicionales de metadatos y auditoría.
4. `migrations/04_migracion_campos_publicaciones.sql`: Nuevos campos (`fecha_entrega`, `fecha_publicacion`, `hora_publicacion`, `miniatura_url`, `plataforma`).
5. `migrations/05_migracion_tipo_contenido_roles.sql`: Actualización de roles (`EDITOR`, `ACOMPAÑANTE`) y formatos de contenido (`REEL`, `VIDEO`, `FLYER`, `CARRUSEL`, `PAGINA_WEB`).
