# auditoria-devops — eco-bogota-api

CI/CD, Docker, Railway y variables de entorno.

## Comandos

```bash
cd api && cat .github/workflows/ci.yml Dockerfile railway.toml 2>/dev/null | head -80
```

## Archivos clave

- `.github/workflows/ci.yml`
- `Dockerfile`, `docker-compose.yml`
- `railway.json`, `railway.toml`
- `scripts/start-prod.js`
- `.env.example`

## Checklist

- [ ] ¿CI ejecuta lint, build y test en PR/push a main?
- [ ] ¿Dockerfile multi-stage y imagen mínima?
- [ ] ¿Healthcheck en Railway apunta a `/api/v1/health`?
- [ ] ¿Variables en `.env.example` documentadas y completas?
- [ ] ¿Secrets no commiteados?
- [ ] ¿Migraciones en deploy (o proceso documentado)?
- [ ] ¿Logs estructurados en producción?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info.
