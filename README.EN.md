# EcoBogotá API

[Versión en español](./README.md)

EcoBogotá API: accounts, waste classification, recycling points, and reports. Used by the [web](https://github.com/FraVelz/eco-bogota-web) and the [app](https://github.com/FraVelz/eco-bogota-app).

| | |
| --- | --- |
| Autor | [Fravelz](https://github.com/FraVelz) |
| Licencia | This repository does not include a license file. |

## Stack

- NestJS, TypeScript
- PostgreSQL, Prisma
- pnpm
- Docker Compose for the local database

## Base layout

Repository skeleton. Inner files change; these pieces stay.

```text
src/          API modules
prisma/       schema and migrations
test/         tests
docs/         operations
```

## Run

```bash
cp .env.example .env
docker compose up -d
pnpm install
pnpm db:migrate
pnpm start:dev
```
