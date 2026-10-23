# auditoria-seguridad — eco-bogota-api

Seguridad del backend: auth, validación, CORS, secrets y permisos.

## Comandos

```bash
cd api && pnpm test
grep -r "password\|secret\|api_key" src --include='*.ts' | grep -v '.dto.' | grep -v 'bcrypt' || true
```

## Archivos clave

- `src/auth/` — `jwt.strategy.ts`, `auth.service.ts`, `roles.guard.ts`, `roles.decorator.ts`
- `src/main.ts` — CORS, ValidationPipe
- `.env.example`, `src/bootstrap-env.ts`
- Controladores con `@Roles()`: `recyclers`, `reports`, `analytics`, `classifications`

## Checklist

- [ ] ¿JWT con expiración configurada y secret en env (no hardcoded)?
- [ ] ¿`bcrypt` con salt rounds adecuados?
- [ ] ¿`ValidationPipe` con `whitelist: true` en todos los DTOs?
- [ ] ¿`RolesGuard` en rutas protegidas; rutas públicas documentadas?
- [ ] ¿CORS: `CORS_ORIGIN` restringido en producción (no `true`)?
- [ ] ¿Prisma parametrizado (sin raw SQL sin sanitizar)?
- [ ] ¿Rate limiting configurado? (gap común si no hay `@nestjs/throttler`)
- [ ] ¿Secrets en `.env.example` sin valores reales?
- [ ] ¿Logs sin exponer tokens ni passwords?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info. Priorizar vulnerabilidades explotables.
