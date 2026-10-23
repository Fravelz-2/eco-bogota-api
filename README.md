# EcoBogotá API

[English version](./README.EN.md)

API de EcoBogotá: cuentas, clasificación de residuos, puntos de reciclaje y reportes. La consumen la [web](https://github.com/FraVelz/eco-bogota-web) y la [app](https://github.com/FraVelz/eco-bogota-app).

| | |
| --- | --- |
| Autor | [Fravelz](https://github.com/FraVelz) |
| Licencia | No hay archivo de licencia en el repositorio. |

## Tecnologías

- NestJS, TypeScript
- PostgreSQL, Prisma
- pnpm
- Docker Compose para la base local

## Estructura base

Esqueleto del repositorio. El contenido interno cambia; estas piezas se mantienen.

```text
src/          módulos de la API
prisma/       esquema y migraciones
test/         pruebas
docs/         operación
```

## Puesta en marcha

```bash
cp .env.example .env
docker compose up -d
pnpm install
pnpm db:migrate
pnpm start:dev
```
