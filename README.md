# API Libros

API REST construida con Node.js, Express, TypeScript y Prisma para gestionar:

- Autenticacion de usuarios (register/login con JWT)
- Libros locales (CRUD)
- Estanteria por usuario (TO_READ, READING, READ)
- Busqueda externa en Google Books
- Importacion de libros externos a la base de datos local
- Documentacion OpenAPI en Swagger

## Stack

- Node.js + Express
- TypeScript
- Prisma + PostgreSQL
- Zod (validacion)
- JWT + bcrypt
- Swagger (swagger-jsdoc + swagger-ui-express)

## Estructura

- src/modules/auth: registro y login
- src/modules/books: CRUD local + importacion
- src/modules/shelf: estanteria por usuario
- src/modules/external: busqueda en Google Books
- src/docs/swagger.ts: configuracion OpenAPI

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

## Instalacion y ejecucion

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

### Scripts

- npm run dev
- npm run type-check
- npm run build
- npm run start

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

## Estado actual

- Backend funcional y probado en Postman
- Swagger funcional con endpoints principales documentados
- Integracion Google Books + importacion local implementada

## Proximos pasos:

- Busqueda hibrida (DB local primero, luego Google)
- Tests unitarios e integracion
- Frontend (Angular/Node.js) consumiendo auth, books, shelf y external

