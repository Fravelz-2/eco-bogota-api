# auditoria-api — eco-bogota-api

Convenciones REST bajo prefijo `api/v1`.

## Comandos

```bash
cd api && grep -r "@Get\|@Post\|@Patch\|@Put\|@Delete" src --include='*.controller.ts'
```

## Archivos clave

- `src/main.ts` — prefijo `api/v1`
- `src/points/points.controller.ts`
- `src/reports/reports.controller.ts`
- `src/recyclers/recyclers.controller.ts`
- `src/classifications/classifications.controller.ts`
- `src/analytics/analytics.controller.ts`
- `src/open-data/open-data.controller.ts`
- `src/auth/auth.controller.ts`
- `src/app.controller.ts` — health

## Checklist

- [ ] ¿Recursos en plural (`/points`, `/reports`)?
- [ ] ¿Verbos HTTP correctos (GET lectura, POST creación, PATCH actualización parcial)?
- [ ] ¿Sin rutas tipo `/getPoints` o `/createPoint`?
- [ ] ¿Códigos HTTP coherentes (201 creación, 204 delete, 404 not found, 401/403 auth)?
- [ ] ¿IDs en path (`/points/:id`) no en body para operaciones estándar?
- [ ] ¿Paginación y filtros en query params?
- [ ] ¿Versionado en prefijo (`api/v1`)?
- [ ] ¿Swagger/OpenAPI documentado? — **gap conocido si no hay `@nestjs/swagger`**

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info. Tabla endpoint × método × observación.
