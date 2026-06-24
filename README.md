# Product Catalog API

API RESTful para administrar un catálogo de productos con autenticación JWT.

**Stack:** NestJS (TypeScript) + PostgreSQL + TypeORM

---

## 🚀 Cómo levantar el proyecto en local

### Prerrequisitos

- **Node.js** >= 18
- **PostgreSQL** >= 14 (o Docker)
- **npm** >= 9

### Opción A: Con Docker Compose (recomendada)

La forma más rápida de levantar todo (PostgreSQL + API):

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd prueba-tecnica-2026

# 2. Levantar los servicios
docker-compose up -d

# 3. ¡Listo! La API estará en:
#    http://localhost:3000/api/docs  (Swagger)
```

Docker Compose crea la base de datos automáticamente ejecutando `database/init.sql`.

### Opción B: Sin Docker (manual)

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd prueba-tecnica-2026

# 2. Instalar dependencias
npm install

# 3. Crear la base de datos en PostgreSQL
psql -U postgres -c "CREATE DATABASE product_catalog_db;"
psql -U postgres -d product_catalog_db -f database/init.sql

# 4. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# 5. Ejecutar en modo desarrollo
npm run start:dev

# 6. ¡Listo! La API estará en:
#    http://localhost:3000/api/docs  (Swagger)
```

---

## 📚 Endpoints

### Autenticación

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/v1/register` | Registrar usuario | ❌ |
| `POST` | `/api/auth/v1/login` | Iniciar sesión → devuelve JWT | ❌ |
| `POST` | `/api/auth/v1/logout` | Cerrar sesión (invalida el token) | ✅ |
| `POST` | `/api/auth/v1/refresh` | Refrescar token (genera nuevo par) | ❌* |

> \*El endpoint de refresh recibe el `refresh_token` en el body, no en el header.

### Productos (todos requieren autenticación)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/products/v1` | Registrar producto |
| `GET` | `/api/products/v1` | Listar productos (con filtros) |
| `GET` | `/api/products/v1/export` | Exportar catálogo a Excel ⭐ |
| `GET` | `/api/products/v1/:id` | Buscar producto por ID |
| `PATCH` | `/api/products/v1/:id` | Actualizar producto |
| `DELETE` | `/api/products/v1/:id` | Eliminar producto (soft delete) |

### Categorías (todos requieren autenticación)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/categories/v1` | Listar categorías |
| `POST` | `/api/categories/v1` | Crear categoría |

### Filtros del listado de productos

```
GET /api/products/v1?sort=nombre-ASC&limit=10&page=2&search_by_name=laptop
```

| Parámetro | Descripción | Ejemplo |
|-----------|-------------|---------|
| `sort` | Ordenar por campo y dirección | `nombre-ASC`, `precio-DESC`, `stock-ASC` |
| `limit` | Resultados por página (default: 10) | `10` |
| `page` | Número de página (default: 1) | `2` |
| `search_by_name` | Buscar por nombre (case-insensitive) | `laptop` |

---

## 🔐 Autenticación JWT

- **Access Token:** Duración de **10 minutos** (`JWT_ACCESS_EXPIRATION=5m`)
- **Refresh Token:** Duración de **7 días** (`JWT_REFRESH_EXPIRATION=7d`)
- **Logout:** Invalida el token agregándolo a una **blacklist** en base de datos
- **Refresh:** Valida el refresh token, lo invalida (blacklist), y genera un nuevo par

### Flujo de autenticación

1. `POST /api/auth/v1/register` → Registrar usuario
2. `POST /api/auth/v1/login` → Obtener `access_token` + `refresh_token`
3. Usar `access_token` en header: `Authorization: Bearer <token>`
4. Cuando el access token expire → `POST /api/auth/v1/refresh` con el `refresh_token`
5. `POST /api/auth/v1/logout` → Invalidar el token actual

---

## ⭐ Endpoint extra: Exportación del catálogo a Excel

```
GET /api/products/v1/export
```

**¿Por qué lo elegí?**

En la gestión administrativa diaria, los encargados del negocio siempre necesitan descargar la información para auditar inventarios, validar datos o crear reportes externos. Este endpoint genera y transmite un archivo Excel (`.xlsx`) con un diseño estético de nivel premium:

- **Fila de cabecera formateada:** En color azul marino con texto blanco en negrita.
- **Formato de celdas específico:** Formato de moneda (`$#,##0.00`) para precios y enteros (`#,##0`) para el inventario.
- **Relaciones incluidas:** Se visualiza la categoría asignada y la fecha de creación del producto.
- **Bordes y alineación:** Bordes claros y alineaciones consistentes (números a la derecha, texto a la izquierda, fechas y códigos centrados).
- **Control de estados:** Muestra tanto productos activos como inactivos (marcando su estado como "Activo" o "Inactivo") para auditorías completas.

Esto demuestra dominio del manejo de buffers/streams de Node.js y la integración de librerías avanzadas de procesamiento de archivos en memoria como `exceljs`.

---

## 🗂️ Estructura del proyecto

```
src/
├── main.ts                              # Bootstrap + Swagger + Filters
├── app.module.ts                        # Root module
├── core/                                # Cross-cutting concerns
│   ├── filters/                         # Exception filters
│   │   ├── all-exceptions.filter.ts
│   │   ├── http-exception.filter.ts
│   │   └── database-exception.filter.ts
│   └── guards/
│       └── jwt-auth.guard.ts
├── shared/                              # Utilidades compartidas
│   ├── constants/messages.constants.ts
│   ├── decorators/current-user.decorator.ts
│   └── dto/api-response.dto.ts
├── database/
│   └── typeorm-cli.config.ts
└── modules/
    ├── auth/                            # Módulo de autenticación
    │   ├── auth.module.ts
    │   ├── auth.tokens.ts
    │   ├── application/
    │   │   ├── dto/
    │   │   ├── services/auth.service.ts
    │   │   └── use-cases/
    │   ├── domain/repositories/
    │   ├── infrastructure/
    │   │   ├── persistence/
    │   │   └── strategies/
    │   └── presentation/controllers/
    └── products/                        # Módulo de productos
        ├── products.module.ts
        ├── application/
        │   ├── dto/
        │   └── use-cases/
        ├── infrastructure/persistence/
        └── presentation/controllers/
```

La arquitectura sigue el patrón **hexagonal** (ports & adapters):
- **Presentation:** Controllers (endpoints HTTP)
- **Application:** Use Cases, DTOs, Services (lógica de orquestación)
- **Domain:** Interfaces de repositorio (puertos)
- **Infrastructure:** Implementaciones TypeORM, estrategias JWT (adaptadores)

---

## 🛠️ Decisiones técnicas

| Decisión | Razonamiento |
|----------|-------------|
| **TypeORM** | ORM robusto con soporte nativo para NestJS, migraciones y QueryBuilder |
| **Arquitectura hexagonal** | Separación clara de responsabilidades, facilita testing y mantenimiento |
| **Soft delete** | `is_active = false` en vez de borrar el registro, preserva integridad referencial |
| **Token blacklist en BD** | Permite invalidar tokens JWT (logout/refresh) de forma confiable |
| **Categorías como tabla separada** | Normalización de datos, evita strings duplicados, permite gestión independiente |
| **ApiResponseDto estándar** | Todas las respuestas siguen la misma estructura: `{ status, data, messages, timestamp }` |
| **class-validator + class-transformer** | Validación declarativa de DTOs con mensajes de error claros en español |
| **Swagger integrado** | Documentación interactiva en `/api/docs` para probar todos los endpoints |
| **Use Cases** | Cada acción es un caso de uso independiente, facilita extensión y testing |

---

## ⚙️ Variables de entorno

| Variable | Descripción | Default |
|----------|-------------|---------|
| `NODE_ENV` | Entorno de ejecución | `development` |
| `PORT` | Puerto del servidor | `3000` |
| `DB_HOST` | Host de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `DB_USERNAME` | Usuario de PostgreSQL | `postgres` |
| `DB_PASSWORD` | Contraseña de PostgreSQL | `postgres` |
| `DB_DATABASE` | Nombre de la base de datos | `product_catalog_db` |
| `JWT_SECRET` | Secret para access tokens | — |
| `JWT_ACCESS_EXPIRATION` | Duración del access token | `5m` |
| `JWT_REFRESH_SECRET` | Secret para refresh tokens | — |
| `JWT_REFRESH_EXPIRATION` | Duración del refresh token | `7d` |

---

## 📜 Script SQL

El script de creación de tablas se encuentra en [`database/init.sql`](database/init.sql). Incluye:

- Tabla `users` (autenticación)
- Tabla `categories` (categorías de productos)
- Tabla `products` (catálogo de productos)
- Tabla `token_blacklist` (invalidación de JWT)
- Índices para optimizar consultas
- Seed de 5 categorías iniciales

---

## 🧪 Scripts disponibles

```bash
npm run start:dev     # Desarrollo con hot-reload
npm run start         # Producción
npm run build         # Compilar TypeScript
npm run lint          # Linter
npm run test          # Unit tests
npm run test:e2e      # E2E tests
```
