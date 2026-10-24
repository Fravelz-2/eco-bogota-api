<p align="center">
  <a href="README.md">Español</a> · <a href="README.en.md">English</a>
</p>

<h1 align="center">EcoBogotá API</h1>

<p align="center">
  <img src="assets/readme-hero.jpg" alt="Sober banner of an API and a map pin" width="100%">
</p>

<p align="center">The pilot NestJS API. The other half, not an open service.</p>

A real backend with Postgres and Prisma, tests, and CI. Together with eco-bogota-web it forms a closed pilot. It is not a service you invite people to use.

<p align="center">
  <a href="https://github.com/FraVelz/eco-bogota-api/actions/workflows/ci.yml"><img src="https://github.com/FraVelz/eco-bogota-api/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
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

## ✨ Features

- NestJS, Prisma, and Postgres.
- `pnpm test` and `pnpm test:e2e`.
- CI in `ci.yml`. Half of a closed pilot.

> [!NOTE]
> This repo does not stand alone. The map lives in eco-bogota-web.

## 🛠️ Tech stack

- **NestJS** — the HTTP service.
- **Prisma and Postgres** — data and migrations.
- **pnpm** — `start:dev`, `db:migrate`, `test`.

## 🚀 Quick start

```bash
cp .env.example .env
pnpm install
pnpm start:dev
```

> [!IMPORTANT]
> You need `.env` (from `.env.example`) and a Postgres database before migrating.

## 📖 Usage

`pnpm db:migrate` applies migrations. `pnpm test` runs the suite.

> [!TIP]
> `pnpm export:openapi` writes the contract if you want to read the API without starting the map.

## 🤝 Contributing

> [!CAUTION]
> Polishing the API does not open the pilot. It is still half of a closed experiment.

Repository by [FraVelz](https://github.com/FraVelz).

> [!WARNING]
> Do not commit `.env`. The database URL stays local.

## 📄 License

This repository does not include a license file.
