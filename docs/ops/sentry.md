# Sentry — EcoBogotá API (E2-2)

## Behavior

- Init: [`src/instrument.ts`](../../src/instrument.ts) (imported first from `main.ts`)
- Nest: `SentryModule.forRoot()` + `SentryGlobalFilter` in `AppModule`
- **No `SENTRY_DSN` → no-op** (local/CI sin secretos)

## Env

```bash
SENTRY_DSN=https://…@….ingest.sentry.io/…
```

Railway → eco-bogota-api → Variables → `SENTRY_DSN`.

## Sample rates

| Signal | Rate |
|--------|------|
| `tracesSampleRate` | `0.05` |

## Verify

1. Set DSN in Railway (production).
2. Redeploy; hit a route that throws (staging) or use Sentry test issue.
3. Confirm event in Sentry Issues within ~1 min.

See also meta: [`docs/ops/alerta-health.md`](../../../docs/ops/alerta-health.md).
