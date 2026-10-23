# auditoria-dx — eco-bogota-api

Experiencia del desarrollador: lint, format, scripts, configuración.

## Comandos

```bash
cd api && pnpm lint && pnpm format --check 2>/dev/null || pnpm run format 2>/dev/null; ls package.json eslint.config.mjs .prettierrc
```

## Archivos clave

- `package.json` — scripts
- `eslint.config.mjs`, `.prettierrc`
- `tsconfig.json`, `nest-cli.json`

## Checklist

- [ ] ¿ESLint configurado y pasa?
- [ ] ¿Prettier integrado?
- [ ] ¿Scripts claros: `dev`, `build`, `test`, `lint`, `format`?
- [ ] ¿Husky/pre-commit? — gap si no hay
- [ ] ¿TypeScript strict sin `@ts-ignore` innecesarios?
- [ ] ¿Hot reload en desarrollo (`nest start --watch`)?

## Informe (chat, español)

Severidad: crítico | alto | medio | bajo | info.
