-- ==============================================================================
-- MIGRACIÓN: TIPO DE CONTENIDO Y FORMATOS PERMITIDOS POR USUARIO
-- Ejecutar en el SQL Editor de tu panel de Supabase
-- ==============================================================================

-- 1. Agregar columna tipoContenido en la tabla de publicaciones
ALTER TABLE public.publicaciones 
ADD COLUMN IF NOT EXISTS "tipoContenido" TEXT DEFAULT 'REEL' 
CHECK ("tipoContenido" IN ('REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB'));

-- 2. Migración inicial para clasificar registros existentes de publicaciones
UPDATE public.publicaciones 
SET "tipoContenido" = CASE 
    WHEN UPPER(plataforma) = 'TIKTOK' THEN 'VIDEO'
    WHEN UPPER(plataforma) = 'YOUTUBE' THEN 'VIDEO'
    WHEN UPPER(plataforma) = 'INSTAGRAM' THEN 'REEL'
    WHEN UPPER(plataforma) = 'OTRO' THEN 'PAGINA_WEB'
    ELSE 'FLYER'
END
WHERE "tipoContenido" IS NULL;

-- 3. Agregar columna formatosPermitidos en la tabla de usuarios
ALTER TABLE public.usuarios 
ADD COLUMN IF NOT EXISTS "formatosPermitidos" TEXT[] 
DEFAULT ARRAY['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB']::TEXT[];

-- 4. Actualizar restricción de roles en la tabla public.usuarios
ALTER TABLE public.usuarios DROP CONSTRAINT IF EXISTS usuarios_rol_check;
ALTER TABLE public.usuarios 
ADD CONSTRAINT usuarios_rol_check 
CHECK (rol IN ('ADMIN', 'USER', 'EDITOR', 'ACOMPAÑANTE'));

-- 5. Poblar formatosPermitidos para usuarios existentes
UPDATE public.usuarios 
SET "formatosPermitidos" = ARRAY['REEL', 'VIDEO', 'FLYER', 'CARRUSEL', 'PAGINA_WEB']::TEXT[] 
WHERE "formatosPermitidos" IS NULL AND rol IN ('ADMIN', 'USER');

UPDATE public.usuarios 
SET "formatosPermitidos" = ARRAY['REEL', 'VIDEO', 'FLYER', 'CARRUSEL']::TEXT[] 
WHERE "formatosPermitidos" IS NULL AND rol = 'ACOMPAÑANTE';

UPDATE public.usuarios 
SET "formatosPermitidos" = ARRAY['REEL', 'VIDEO']::TEXT[] 
WHERE "formatosPermitidos" IS NULL AND rol = 'EDITOR';
