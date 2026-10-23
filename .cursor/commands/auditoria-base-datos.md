# auditoria-base-datos — eco-bogota-api

Modelo Prisma, migraciones, índices y relaciones.

## Comandos

```bash
cd api && pnpm exec prisma validate && pnpm exec prisma migrate status
```

## Archivos clave

- `prisma/schema.prisma`
- `prisma/migrations/`
- `prisma/seed.ts`

## Checklist

- [ ] ¿`prisma validate` sin errores?
- [ ] ¿Migraciones aplicadas y sincronizadas?
- [ ] ¿Claves primarias y foráneas correctas?
- [ ] ¿`onDelete`/`onUpdate` definidos donde importa (cascadas)?
- [ ] ¿Índices en campos de filtro (`status`, `material`, fechas, geo)?
- [ ] ¿Normalización razonable (sin duplicación innecesaria)?
- [ ] ¿Enums para estados fijos vs strings libres?
- [ ] ¿Seed idempotente y sin datos sensibles?
- [ ] ¿Connection pooling considerado para producción?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info. Sugerir índices o cambios de relación concretos.
