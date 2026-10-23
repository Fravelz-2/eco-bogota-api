# auditoria-arquitectura — eco-bogota-api

Revisar si la estructura NestJS separa bien responsabilidades y escala por módulos.

## Comandos

```bash
cd api && find src -name '*.ts' | head -50
```

## Archivos clave

- `src/app.module.ts` — registro de módulos
- `src/*/points.module.ts`, `reports.module.ts`, `auth.module.ts`, etc.
- Por módulo: `*.controller.ts`, `*.service.ts`, `dto/`

## Checklist

- [ ] ¿Cada dominio tiene su módulo (`points`, `reports`, `recyclers`, `classifications`, `analytics`, `open-data`, `auth`)?
- [ ] ¿Controller solo enruta y valida; lógica en Service?
- [ ] ¿DTOs separados de entidades Prisma?
- [ ] ¿`PrismaService` solo en capa de datos, no en controllers?
- [ ] ¿Hay código duplicado entre services (queries repetidas)?
- [ ] ¿`bootstrap-env.ts` y `config/` centralizan configuración?
- [ ] ¿Anti-patrones: archivos `*2.ts`, `*Final.ts`, god-services >400 líneas?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info. Incluir rutas concretas y sugerencia de refactor mínima.
