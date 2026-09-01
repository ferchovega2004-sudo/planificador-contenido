# ✨ Gara Digital — Planificador de Contenido & Workflow Studio

<div align="center">

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg?style=for-the-badge&color=8b5cf6)
![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green.svg?style=for-the-badge)

<p align="center">
  <b>Plataforma integral de alto rendimiento para la gestión, planificación visual, calendarización y producción de contenido digital y campañas publicitarias para agencias y equipos creativos.</b>
</p>

[Características](#-características-principales) •
[Arquitectura](#-arquitectura-del-sistema) •
[Stack Tecnológico](#-stack-tecnológico) •
[Instalación](#-instalación-y-configuración) •
[Base de Datos](#-configuración-de-base-de-datos-supabase) •
[Despliegue](#-despliegue-en-producción)

---

</div>

## 📌 Descripción General

**Gara Digital Planificador** es una solución web moderna tipo SPA (*Single Page Application*) diseñada específicamente para agencias de marketing, productoras audiovisuales y equipos de creación de contenido. Centraliza todo el ciclo de vida de los entregables: desde la ideación del guion y asignación del responsable, hasta el control de estados de edición, previsualización de publicaciones en redes sociales y calendarización de lanzamientos.

Su diseño visual implementa un sistema estético **Cyber-Neón / Dark Mode** con tipografía *Outfit*, acentos vibrantes, micro-animaciones y soporte para Drag & Drop nativo.

---

## 🚀 Características Principales

### 1. 📊 Dashboard Ejecutivo & Métricas en Tiempo Real
- Vista panorámica de KPIs clave: entregas pendientes, contenido en edición, publicaciones listas y completadas.
- Alertas de entregas próximas y atrasadas.
- Gráficos de distribución de publicaciones por cliente y formato (Reels, Videos, Flyers, Carruseles, Webs).
- Accesos rápidos a acciones frecuentes.

### 2. 📅 Calendario Matriz Interactivo
- **Múltiples vistas:** Mes completo, Semana detallada y Vista de Lista.
- **Drag & Drop nativo:** Reprogramación ágil de publicaciones arrastrando tarjetas entre días.
- **Creación rápida:** Doble clic en cualquier fecha para agendar una nueva entrega.
- **Filtros avanzados:** Filtrado instantáneo por marca/cliente, estado y tipo de formato.

### 3. 📋 Tablero Kanban de Producción
- Flujo de trabajo dividido en 4 columnas de estado:
  - 🟡 **Por Grabar:** Guiones listos en espera de grabación de recursos.
  - 🔵 **Edición:** Material en fase de montaje, postproducción y diseño.
  - 🟣 **Terminado:** Contenido aprobado listo para calendarizar o programar.
  - 🟢 **Publicado:** Contenido distribuido con éxito en las plataformas.
- Arrastre fluido entre columnas con actualización instantánea en la nube.
- Indicador visual del responsable asignado, hora programada y miniatura del entregable.

### 4. ✍️ Editor Integral de Publicaciones & Guiones
- Modal detallado con campos para:
  - Título y objetivo de la publicación.
  - Formato: **Reel**, **Video Largo**, **Flyer**, **Carrusel** o **Página Web**.
  - Editor de guiones técnicos y copys publicitarios.
  - Enlaces a carpetas en Google Drive / Dropbox.
  - Selector interactivo de hora radial (`RadialTimePicker`).
  - Asignación de miembro responsable del equipo.
  - Notas internas de producción y enlaces a miniaturas.

### 5. 📱 Social Media Live Preview
- Previsualizador interactivo en tiempo real que simula el resultado final en plataformas como:
  - **Instagram Post / Carrusel**
  - **TikTok / Instagram Reels (Formato vertical 9:16)**
  - **Facebook Post**
  - **Web Banner / Landing**
- Permite verificar el impacto visual del copy, hashtags y miniatura antes de la entrega final.

### 6. 👥 Gestión de Clientes (Marcas)
- CRUD completo de marcas comerciales.
- Gestión de lineamientos de contenido por cliente.
- Contador de publicaciones activas asociadas.
- Aislamiento de métricas por cuenta publicitaria.

### 7. 🔐 Control de Acceso Basado en Roles (RBAC) & Presets
- Roles de usuario soportados:
  - `ADMIN`: Control total del sistema, gestión de usuarios, clientes y reportes.
  - `USER`: Gestión y visualización general de contenido.
  - `EDITOR`: Enfocado en la producción y avance de piezas asignadas.
  - `ACOMPAÑANTE`: Asesor o ejecutivo de cuenta con visualización de marcas.
- **Presets de permisos por formato:**
  - 🎥 **Editor de Video:** Acceso exclusivo a Reels y Videos.
  - 🎨 **Diseñador Gráfico:** Acceso a Flyers y Carruseles.
  - 🤝 **Acompañante de Marca:** Acceso a contenido audiovisual y gráfico.
  - ⭐ **Acceso Total:** Permisos irrestrictos sobre todos los formatos.

### 8. 🗑️ Papelera de Reciclaje & Soft Delete
- Eliminación segura no destructiva para clientes y publicaciones (`deletedAt`).
- Pestaña de Papelera con opción de **Restaurar** elementos o realizar un **Borrado Definitivo**.

### 9. 📑 Generación de Reportes & Exportación PDF
- Filtros por cliente, rango de fechas y estados.
- Renderizado de tablas en formato apaisado (*Landscape*) optimizadas para impresión o exportación directa a PDF desde el navegador.

---

## 🏗️ Arquitectura del Sistema

```mermaid
graph TD
    A[Usuario / Navegador] -->|Autenticación & Consultas| B[Frontend React 19 + Vite]
    B -->|Supabase Client SDK| C[Supabase Cloud Backend]
    
    subgraph Supabase Cloud
        C --> D[Supabase Auth - JWT]
        C --> E[PostgreSQL Database]
        C --> F[Row Level Security - RLS]
        C --> G[Database Triggers & Functions]
    end
    
    subgraph Módulos Frontend
        B --> H[Dashboard & KPIs]
        B --> I[Calendario Matriz]
        B --> J[Tablero Kanban]
        B --> K[Social Live Preview]
        B --> L[Reportes PDF]
        B --> M[Gestión de Clientes]
        B --> N[Administración RBAC]
    end
```

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Descripción |
|---|---|---|
| **Frontend Framework** | React 19 (`react`, `react-dom`) | Interfaz de usuario reactiva basada en hooks |
| **Lenguaje** | TypeScript 5.9 | Tipado estático y robustez en desarrollo |
| **Build Tool & Bundler** | Vite 7 | Entorno de desarrollo ultra rápido y compilación optimizada |
| **Backend as a Service** | Supabase | Base de datos PostgreSQL, Auth, y APIs serverless |
| **Autenticación** | Supabase Auth (JWT + RLS) | Manejo de sesiones seguras y control de acceso por filas |
| **Estilos & UI** | Vanilla CSS Moderno | Variables CSS, Glassmorphism, diseño responsivo y tema Cyber-Neón |
| **Tipografía** | Outfit (Google Fonts) | Tipografía geométrica y moderna de alta legibilidad |

---

## 📁 Estructura del Repositorio

```text
Planificador_contenido/
├── frontend/                        # Aplicación Frontend (Vite + React)
│   ├── public/                      # Assets estáticos
│   ├── src/
│   │   ├── assets/
│   │   │   └── main.css             # Sistema de diseño global y variables de tema
│   │   ├── components/              # Componentes y páginas de la interfaz
│   │   │   ├── CalendarioPage.tsx   # Calendario interactivo (Mes/Semana/Lista)
│   │   │   ├── ClientesPage.tsx     # CRUD y administración de marcas
│   │   │   ├── DashboardPage.tsx    # Dashboard principal con métricas y alertas
│   │   │   ├── DetallePublicacionModal.tsx # Editor modal de publicaciones y guiones
│   │   │   ├── KanbanPage.tsx       # Tablero Kanban con Drag & Drop
│   │   │   ├── LoginPage.tsx        # Pantalla de inicio de sesión
│   │   │   ├── PapeleraTab.tsx      # Gestión de elementos eliminados
│   │   │   ├── RadialTimePicker.tsx # Selector circular de hora
│   │   │   ├── ReportesPage.tsx     # Generación de reportes imprimibles
│   │   │   ├── SocialPreview.tsx    # Previsualizador de redes sociales
│   │   │   ├── UsuariosPage.tsx     # Administración de usuarios y permisos
│   │   │   └── ...
│   │   ├── services/
│   │   │   ├── api.ts               # Lógica de negocio y consultas Supabase
│   │   │   └── supabaseClient.ts    # Configuración e instanciación de Supabase
│   │   ├── App.tsx                  # Enrutador principal y layout
│   │   └── main.tsx                 # Bootstrap de la aplicación React
│   ├── .env                         # Variables de entorno locales
│   ├── package.json                 # Dependencias del frontend
│   ├── tsconfig.json                # Configuración de TypeScript
│   ├── vercel.json                  # Configuración de despliegue en Vercel
│   └── vite.config.ts               # Configuración de Vite
│
├── schema_supabase_planificador.sql # Creación inicial de tablas y triggers
├── migracion_campos_publicaciones.sql # Migración de campos extendidos
├── migracion_tipo_contenido_roles.sql # Migración de roles RBAC y formatos
├── schema_supabase_acceso.sql       # Políticas de acceso y seguridad RLS
├── package.json                     # Scripts de conveniencia en la raíz
└── README.md                        # Documentación principal del proyecto
```

---

## ⚙️ Instalación y Configuración

### 1. Prerrequisitos
- **Node.js**: v20.x o superior instalado ([Descargar Node.js](https://nodejs.org/)).
- **npm** o **pnpm** / **yarn**.
- Una cuenta activa en [Supabase](https://supabase.com/).

### 2. Clonar el Repositorio
```bash
git clone https://github.com/TU_USUARIO/Planificador_contenido.git
cd Planificador_contenido
```

### 3. Configurar Variables de Entorno
Crea o edita el archivo `.env` dentro de la carpeta `frontend/`:

```bash
# frontend/.env
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=TU_LLAVE_PUBLICA_ANON
```

> 💡 Puedes obtener estos valores en tu panel de Supabase en **Project Settings > API**.

### 4. Instalar Dependencias
Desde la raíz del proyecto:
```bash
npm run install:all
```
*O ingresando directamente a la carpeta frontend:*
```bash
cd frontend
npm install
```

### 5. Ejecutar en Modo de Desarrollo
```bash
npm run dev
```
La aplicación estará disponible inmediatamente en `http://localhost:5173`.

### 6. Compilar para Producción
```bash
npm run build
```
Los archivos optimizados se generarán en la carpeta `frontend/dist/`.

---

## 🗄️ Configuración de Base de Datos (Supabase)

Para inicializar la base de datos en tu proyecto de Supabase, ve al apartado **SQL Editor** y ejecuta los scripts en el siguiente orden:

1. **`schema_supabase_planificador.sql`**: Crea las tablas base (`clientes`, `publicaciones`, `usuarios`), triggers automáticos de registro y políticas RLS iniciales.
2. **`migracion_campos_publicaciones.sql`**: Agrega soporte para miniaturas, responsable asignado, hora de publicación y fechas de entrega.
3. **`migracion_tipo_contenido_roles.sql`**: Configura la columna de tipos de contenido (`tipoContenido`), los roles extendidos (`ADMIN`, `USER`, `EDITOR`, `ACOMPAÑANTE`) y la matriz de formatos permitidos (`formatosPermitidos`).
4. **`schema_supabase_acceso.sql`**: Ajusta las políticas de permisos para que los administradores puedan gestionar las tablas sin restricciones.

---

## 🌐 Despliegue en Producción

### Despliegue en Vercel
El proyecto incluye un archivo `frontend/vercel.json` listo para manejar el enrutamiento de SPAs.

1. Conecta tu repositorio de GitHub en [Vercel](https://vercel.com).
2. Configura:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Agrega las variables de entorno en el dashboard de Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Haz clic en **Deploy**.

---

## 🔐 Seguridad y Buenas Prácticas

- **Row Level Security (RLS):** Toda consulta a PostgreSQL pasa por validaciones a nivel de fila asegurando que sólo usuarios autenticados y con los roles adecuados puedan modificar o consultar información.
- **Sin conexión directa expuesta:** No se exponen credenciales maestras de base de datos en el cliente; toda la comunicación se realiza mediante el SDK oficial de Supabase con tokens JWT cifrados.
- **Eliminación Lógica (Soft Delete):** Ningún dato crítico se borra físicamente sin confirmación previa en la papelera, previniendo pérdidas accidentales de trabajo.

---

## 📄 Licencia

Este proyecto se encuentra bajo la Licencia **MIT**. Consulta el archivo `LICENSE` para más información.

---

<div align="center">
  <b>Desarrollado con ❤️ para la optimización y escalabilidad de equipos creativos digitales.</b>
</div>
