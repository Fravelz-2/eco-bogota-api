<p align="center">
  <a href="README.md">Español</a> · <a href="README.en.md">English</a>
</p>

<h1 align="center">EcoBogotá API</h1>

<p align="center">
  <img src="assets/readme-hero.jpg" alt="Banner sobrio de una API y un pin de mapa" width="100%">
</p>

<p align="center">API NestJS del piloto. La otra mitad, no un servicio abierto.</p>

Backend real con Postgres y Prisma, pruebas y CI. Junto con eco-bogota-web forma un piloto cerrado. No es un servicio al que invitar gente.

<p align="center">
  <a href="https://github.com/FraVelz/eco-bogota-api/actions/workflows/ci.yml"><img src="https://github.com/FraVelz/eco-bogota-api/actions/workflows/ci.yml/badge.svg" alt="Estado de CI"></a>
</p>

<p align="center">
  <a href="https://skillicons.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=nestjs,ts,postgres,prisma,pnpm,githubactions&theme=dark&perline=6">
      <source media="(prefers-color-scheme: light)" srcset="https://skillicons.dev/icons?i=nestjs,ts,postgres,prisma,pnpm,githubactions&theme=light&perline=6">
      <img alt="NestJS, TypeScript, PostgreSQL, Prisma, pnpm, GitHub Actions" src="https://skillicons.dev/icons?i=nestjs,ts,postgres,prisma,pnpm,githubactions&perline=6">
    </picture>
  </a>
</p>

## ✨ Características

- NestJS, Prisma y Postgres.
- `pnpm test` y `pnpm test:e2e`.
- CI en `ci.yml`. Mitad de un piloto cerrado.

> [!NOTE]
> Este repo no se entiende solo. El mapa está en eco-bogota-web.

## 🛠️ Tecnologías

- **NestJS** — el servicio HTTP.
- **Prisma y Postgres** — datos y migraciones.
- **pnpm** — `start:dev`, `db:migrate`, `test`.

## 🚀 Inicio rápido

```bash
cp .env.example .env
pnpm install
pnpm start:dev
```

> [!IMPORTANT]
> Hace falta `.env` (desde `.env.example`) y una base Postgres antes de migrar.

## 📖 Uso

`pnpm db:migrate` aplica migraciones. `pnpm test` corre la suite.

> [!TIP]
> `pnpm export:openapi` escribe el contrato si quieres leer la API sin arrancar el mapa.

## 🤝 Contribuir

> [!CAUTION]
> Pulir la API no abre el piloto. Sigue siendo la mitad de un experimento cerrado.

Repositorio de [FraVelz](https://github.com/FraVelz).

> [!WARNING]
> No subas `.env`. La URL de la base va solo en local.

## 📄 Licencia

Este repositorio no incluye un archivo de licencia.
