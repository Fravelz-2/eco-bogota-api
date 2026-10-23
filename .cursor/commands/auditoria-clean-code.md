# auditoria-clean-code — eco-bogota-api

Calidad de código TypeScript/NestJS: nombres, complejidad, DRY, SOLID.

## Comandos

```bash
cd api && pnpm lint && pnpm test
```

## Archivos clave

- `src/**/*.service.ts`, `src/**/*.controller.ts`
- `eslint.config.mjs`, `.prettierrc`

## Checklist

- [ ] ¿`pnpm lint` pasa sin errores?
- [ ] ¿Tests unitarios/e2e pasan?
- [ ] ¿Funciones >40 líneas que deban dividirse?
- [ ] ¿Archivos >300 líneas?
- [ ] ¿Nombres descriptivos (no abreviaturas crípticas)?
- [ ] ¿DRY: queries Prisma duplicadas entre services?
- [ ] ¿Comentarios obsoletos o que repiten el código?
- [ ] ¿SOLID: services con una responsabilidad clara?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info. Quick wins vs refactors mayores.
