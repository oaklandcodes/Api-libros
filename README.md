# API Libros

API REST construida con Node.js, Express, TypeScript y Prisma para gestionar:

- Autenticacion de usuarios (register/login con JWT)
- Libros locales (CRUD)
- Estanteria por usuario (TO_READ, READING, READ)
- Busqueda externa en Google Books
- Importacion de libros externos a la base de datos local
- Documentacion OpenAPI en Swagger

## Objetivo del proyecto

Este proyecto se construyo como practica real de backend junior para cubrir un flujo completo:

- autenticar usuarios
- mantener una base de datos local de libros
- gestionar estanteria por usuario
- consumir una API externa (Google Books)
- importar datos externos y evitar duplicados
- documentar la API para pruebas y portfolio

La idea es que, cuando vuelvas en varios meses, este README te recuerde no solo el "que", sino tambien el "por que" de cada decision.

## Stack

- Node.js + Express
- TypeScript
- Prisma + PostgreSQL
- Zod (validacion)
- JWT + bcrypt
- Swagger (swagger-jsdoc + swagger-ui-express)

## Por que esta arquitectura

Se uso una estructura por modulos y capas para separar responsabilidades y facilitar mantenimiento.

- Modulos por dominio (`auth`, `books`, `shelf`, `external`):
	cada modulo agrupa su logica funcional y evita mezclar conceptos.
- Rutas:
	declaran endpoints y middleware (ej. autenticacion).
- Controladores:
	reciben HTTP request/response y delegan logica.
- Servicios:
	aplican reglas de negocio (validaciones, conflictos, decisiones).
- Repositorios:
	encapsulan acceso a datos (Prisma/memoria) y permiten cambiar implementacion sin romper servicios.

Beneficios de esta forma:

- codigo mas facil de leer y testear
- cambios localizados por dominio
- menor acoplamiento entre HTTP y persistencia
- base solida para escalar a mas funcionalidades

## Estructura

- src/modules/auth: registro y login
- src/modules/books: CRUD local + importacion
- src/modules/shelf: estanteria por usuario
- src/modules/external: busqueda en Google Books
- src/docs/swagger.ts: configuracion OpenAPI

### Estructura interna de cada modulo (patron general)

- `routes`: define endpoints
- `controllers`: capa HTTP
- `services`: reglas de negocio
- `repositories`: acceso a datos
- `validators`: esquemas Zod

Este patron se repite para mantener consistencia mental en todo el proyecto.

## Dependencias usadas y por que

### Core runtime

- `express`: framework HTTP minimalista y estandar en Node.js.
- `cors`: habilita llamadas desde frontend en otro origen.
- `morgan`: logging de requests para debug rapido.
- `dotenv`: carga variables de entorno desde `.env`.

### Tipado y validacion

- `typescript`: evita errores comunes en runtime y mejora autocompletado.
- `zod`: valida entrada/salida con esquemas declarativos.
	Se eligio para evitar confiar en datos del cliente y centralizar reglas (ej. status valido, query minima, etc.).

### Persistencia

- `prisma` + `@prisma/client`: ORM tipado para modelar DB y consultas seguras.
- `pg` + `@prisma/adapter-pg`: driver/adaptador para PostgreSQL.

Por que Prisma:

- migraciones claras
- cliente tipado
- productividad alta en CRUD

### Seguridad y autenticacion

- `jsonwebtoken`: emision/verificacion de JWT para auth stateless.
- `bcrypt`: hash de contrasenas (nunca guardar password plano).

### Documentacion

- `swagger-jsdoc` + `swagger-ui-express`: documentar y probar endpoints desde `/docs`.

### Desarrollo

- `ts-node-dev`: recarga en caliente durante desarrollo.
- `@types/*`: tipados para librerias en TypeScript.

## Variables de entorno

Crea un archivo .env local (no se sube al repo):

```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB
JWT_SECRET=tu_jwt_secret_seguro
JWT_EXPIRES_IN=2h
GOOGLE_BOOKS_API_KEY=
```

Nota: GOOGLE_BOOKS_API_KEY es opcional. Si falla la llamada con key, el servicio reintenta sin key.

## Modelado de datos (resumen)

- `User`: usuario autenticado.
- `Book`: catalogo local de libros.
- `UserBook`: tabla puente usuario-libro con `status` de lectura.

Relacion clave:

- un usuario puede tener muchos libros en estanteria
- un libro puede estar en estanteria de muchos usuarios
- `@@unique([userId, bookId])` evita repetir el mismo libro para el mismo usuario

## Instalacion y ejecucion

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

## Acceso local (como usar la API en tu maquina)

Con el servidor levantado (`npm run dev`), la API queda disponible en:

- Base URL local: http://localhost:3001
- Health check: http://localhost:3001/ping
- Swagger UI: http://localhost:3001/docs

Prueba rapida en terminal:

```bash
curl http://localhost:3001/ping
```

Si responde `pong`, el backend esta corriendo correctamente en local.

Primer paso para usar endpoints protegidos:

1. registrarte en `POST /auth/register` (si no tienes cuenta)
2. iniciar sesion en `POST /auth/login`
3. copiar el `accessToken` y enviarlo como `Authorization: Bearer <token>`

Para Postman/Insomnia usa:

- `{{baseUrl}} = http://localhost:3001`
- primero `{{baseUrl}}/auth/register` y `{{baseUrl}}/auth/login`
- luego endpoints protegidos como `{{baseUrl}}/books/import` y `{{baseUrl}}/shelf` con token.

### Scripts

- npm run dev
- npm run type-check
- npm run build
- npm run start

## Docker (paso a paso)

### Paso 1: Dockerizar solo la API

Se agregaron dos archivos base:

- `Dockerfile`: define como construir y ejecutar la API dentro de un contenedor.
- `.dockerignore`: evita copiar archivos innecesarios (ej. `node_modules`, `.git`, `dist`) para builds mas rapidos.

Que hace el `Dockerfile` en este proyecto:

1. usa imagen base `node:20-alpine`
2. instala dependencias con `npm ci`
3. genera cliente Prisma (`npx prisma generate`)
4. compila TypeScript (`npm run build`)
5. expone puerto `3000`
6. arranca en modo produccion (`npm run start`)

Comando para construir la imagen:

```bash
docker build -t api-libros .
```

En el siguiente paso conectaremos esta imagen con PostgreSQL usando docker-compose.

## Endpoints clave

### Health

- GET /ping

### Auth

- POST /auth/register
- POST /auth/login

### Books (local)

- GET /books
- POST /books
- GET /books/:id
- PATCH /books/:id
- DELETE /books/:id

### Import

- POST /books/import

Regla anti-duplicados: title + author + year.
Si ya existe, devuelve 409 Conflict.

### Shelf

- POST /shelf
- PATCH /shelf/:bookId
- DELETE /shelf/:bookId
- GET /shelf

### External

- GET /external/books?query=...

## Swagger

Con el servidor levantado:

- http://localhost:3001/docs

![Swagger API Docs](./docs/swagger-screenshot.png)

## Flujo recomendado de uso

1. Registrar o login para obtener token
2. Buscar libro externo en /external/books
3. Importar libro a DB local con /books/import
4. Agregar a estanteria con /shelf
5. Cambiar estado con PATCH /shelf/:bookId

## Decisiones de negocio importantes

- Antiduplicados en importacion: evita ensuciar catalogo local con entradas repetidas.
- Validacion con Zod antes de persistir: no se guarda data invalida.
- JWT para proteger endpoints privados: solo usuario autenticado modifica su estanteria.
- Fallback Google Books sin API key: la feature sigue funcionando aunque falle la key.
- Repositorios separados: simplifica cambio de fuente de datos y testing.


## Estado actual

- Backend funcional y probado en Postman
- Swagger funcional con endpoints principales documentados
- Integracion Google Books + importacion local implementada

## Proximos pasos:

- Busqueda hibrida (DB local primero, luego Google)
- Tests unitarios e integracion
- Frontend en Angular consumiendo esta API en Node.js
- Deploy publico (Render/Railway/Fly)


