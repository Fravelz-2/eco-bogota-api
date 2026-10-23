# auditoria-escalabilidad — eco-bogota-api

¿Qué pasa con 100k o 1M usuarios?

## Archivos clave

- `docker-compose.yml` — Redis
- `src/main.ts`, `src/app.module.ts`
- `prisma/schema.prisma`
- `src/points/points.service.ts` (queries geo)

## Checklist

- [ ] ¿API stateless (JWT, sin sesión en memoria)?
- [ ] ¿Redis usado en producción (no solo docker-compose local)?
- [ ] ¿Rate limiting por IP/usuario?
- [ ] ¿Connection pooling Prisma/PgBouncer?
- [ ] ¿Colas para tareas pesadas (clasificación, reportes)? — gap si no hay
- [ ] ¿Paginación obligatoria en listados?
- [ ] ¿Índices DB para queries frecuentes bajo carga?
- [ ] ¿Horizontal scaling posible (múltiples instancias Railway)?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info. Escenario 100k vs 1M si aplica.
