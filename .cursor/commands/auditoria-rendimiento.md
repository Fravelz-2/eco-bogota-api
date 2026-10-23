# auditoria-rendimiento — eco-bogota-api

Rendimiento de queries, paginación y tiempo de respuesta.

## Comandos

```bash
cd api && pnpm build && pnpm test
```

## Archivos clave

- `src/points/points.service.ts`, `reports.service.ts`, `recyclers.service.ts`
- `prisma/schema.prisma` — índices
- `src/analytics/analytics.service.ts`

## Checklist

- [ ] ¿N+1 queries (`include` anidados excesivos, loops con `findMany`)?
- [ ] ¿Listados con paginación (`skip`/`take` o cursor)?
- [ ] ¿Campos filtrados frecuentes tienen índice en schema?
- [ ] ¿Respuestas grandes sin límite de tamaño?
- [ ] ¿Queries geo/espaciales optimizadas?
- [ ] ¿Select solo campos necesarios (`select` vs traer todo)?
- [ ] ¿Operaciones pesadas bloquean el event loop?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info. Citar query o endpoint afectado.
